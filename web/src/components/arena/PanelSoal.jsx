import { useCallback, useEffect, useState } from 'react'
import { ambilStatistikSoalSesi } from '../../services/api.js'
import Hitungmundur from './Hitungmundur.jsx'

// Menampilkan soal sesi satu per satu di SmartBoard dengan penghitung penjawab, distribusi A–D, & pintasan keyboard.
export default function PanelSoal({
  sesiId,
  sesiStatus,
  jumlahPeserta = 0,
  soal = [],
  progres,
  onUbahProgres,
  durasiSesi,
}) {
  const [indeks, setIndeks] = useState(() => {
    const aktif = soal.findIndex((item) => item.id === progres?.soalId)
    return aktif >= 0 ? aktif : 0
  })
  const [progresAktif, setProgresAktif] = useState(progres)
  const [tampilJawaban, setTampilJawaban] = useState(Boolean(progres?.jawabanDitampilkan))
  const [errorProgres, setErrorProgres] = useState('')
  const [statistik, setStatistik] = useState({ totalJawaban: 0, distribusi: {} })
  const sekarang = soal[indeks]

  useEffect(() => {
    setProgresAktif(progres)
  }, [progres])

  useEffect(() => {
    if (indeks >= soal.length && soal.length > 0) {
      setIndeks(0)
    }
  }, [indeks, soal.length])

  const simpanProgres = useCallback(
    async (soalId, jawabanDitampilkan) => {
      if (!onUbahProgres) return null
      try {
        setErrorProgres('')
        const tersimpan = await onUbahProgres({ soalId, jawabanDitampilkan })
        setProgresAktif(tersimpan)
        return tersimpan
      } catch (error) {
        setErrorProgres(error.message || 'Progres sesi tidak dapat disimpan.')
        return null
      }
    },
    [onUbahProgres],
  )

  useEffect(() => {
    if (!sekarang || progresAktif?.soalId === sekarang.id) return
    setTampilJawaban(false)
    simpanProgres(sekarang.id, false)
  }, [sekarang?.id, progresAktif?.soalId, simpanProgres])

  const bukaJawaban = useCallback(() => {
    if (!sekarang) return
    setTampilJawaban(true)
    simpanProgres(sekarang.id, true)
  }, [sekarang, simpanProgres])

  const toggleJawaban = useCallback(() => {
    if (!sekarang) return
    const berikutnya = !tampilJawaban
    setTampilJawaban(berikutnya)
    simpanProgres(sekarang.id, berikutnya)
  }, [sekarang, simpanProgres, tampilJawaban])

  // Polling jumlah penjawab & distribusi jawaban A–D saat sesi berlangsung.
  useEffect(() => {
    if (!sesiId || !sekarang?.id || sesiStatus !== 'berlangsung') {
      setStatistik({ totalJawaban: 0, distribusi: {} })
      return undefined
    }
    let active = true
    const ambil = async () => {
      try {
        const res = await ambilStatistikSoalSesi(sesiId, sekarang.id)
        if (!active || !res) return
        setStatistik(res)
        if (
          !tampilJawaban &&
          jumlahPeserta > 0 &&
          Number(res.totalJawaban) >= Number(jumlahPeserta)
        ) {
          bukaJawaban()
        }
      } catch {
        // abaikan error polling sementara
      }
    }
    ambil()
    const id = setInterval(ambil, 2000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [sesiId, sesiStatus, sekarang?.id, jumlahPeserta, tampilJawaban, bukaJawaban])

  const pindah = useCallback(
    (arah) => {
      setIndeks((i) => Math.min(Math.max(i + arah, 0), Math.max(0, soal.length - 1)))
      setTampilJawaban(false)
      setStatistik({ totalJawaban: 0, distribusi: {} })
    },
    [soal.length],
  )

  // Pintasan keyboard: ← → untuk pindah soal, Spasi untuk membuka/menutup jawaban.
  useEffect(() => {
    function tekan(e) {
      const tag = e.target?.tagName?.toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return
      if (e.key === 'ArrowRight') pindah(1)
      if (e.key === 'ArrowLeft') pindah(-1)
      if (e.key === ' ') {
        e.preventDefault()
        toggleJawaban()
      }
    }
    window.addEventListener('keydown', tekan)
    return () => window.removeEventListener('keydown', tekan)
  }, [pindah, toggleJawaban])

  if (!sekarang) return <div className="v2a-kosong">Sesi ini belum punya soal.</div>

  const durasiSoal = Number(durasiSesi) || Number(sekarang.durasiDetik) || 30
  const kunciIsian = (sekarang.opsi || [])
    .filter((o) => o.kunci)
    .map((o) => o.teks)
    .join(' / ')
  const totalJawab = Number(statistik.totalJawaban || 0)

  return (
    <div className="v2a-panel-soal">
      <div className="v2a-soal-meta-row">
        <div className="v2a-redup v2a-soal-counter">
          Soal {indeks + 1} dari {soal.length} · <strong>{sekarang.bloom}</strong> · {durasiSoal} dtk
          {' · '}
          <strong>
            Menjawab: {totalJawab}
            {jumlahPeserta > 0 ? ` / ${jumlahPeserta}` : ''}
          </strong>
        </div>
        <Hitungmundur
          detik={durasiSoal}
          kunci={sekarang.id}
          mulaiMs={progresAktif?.soalId === sekarang.id ? progresAktif.mulaiMs : null}
          selisihMs={progresAktif?.serverOffsetMs || 0}
          berhenti={tampilJawaban}
          onHabis={bukaJawaban}
        />
      </div>

      <div className="v2a-teks-soal">{sekarang.teks}</div>

      {sekarang.tipe === 'isian' ? (
        <div className={`v2a-opsi-arena v2a-opsi-isian ${tampilJawaban ? 'benar' : ''}`}>
          {tampilJawaban ? `Jawaban: ${kunciIsian}` : 'Soal isian — siswa mengetik jawabannya'}
        </div>
      ) : (
        <div className="v2a-grid-opsi">
          {(sekarang.opsi || []).map((o) => {
            const countOpsi = Number(statistik.distribusi?.[o.huruf] || 0)
            const pctOpsi = totalJawab > 0 ? Math.round((countOpsi / totalJawab) * 100) : 0
            return (
              <div
                key={o.id || o.huruf}
                className={`v2a-opsi-arena ${tampilJawaban && o.kunci ? 'benar' : ''} ${
                  tampilJawaban && !o.kunci ? 'redam' : ''
                }`}
                style={{ cursor: 'default', flexDirection: 'column', alignItems: 'stretch', gap: 6 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="v2a-huruf">{o.huruf}</span>
                  <span className="v2a-opsi-teks" style={{ flex: 1 }}>{o.teks}</span>
                  {tampilJawaban && (
                    <strong style={{ fontSize: '0.9em', opacity: 0.9 }}>
                      {countOpsi} ({pctOpsi}%)
                    </strong>
                  )}
                </div>
                {tampilJawaban && totalJawab > 0 && (
                  <div
                    style={{
                      height: 6,
                      borderRadius: 999,
                      background: 'rgba(15, 23, 42, 0.12)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${pctOpsi}%`,
                        background: o.kunci ? '#10b981' : '#6366f1',
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {tampilJawaban && sekarang.pembahasan && (
        <div className="v2a-pembahasan">
          <strong>Pembahasan:</strong> {sekarang.pembahasan}
        </div>
      )}

      <div className="v2a-panel-aksi">
        <button
          type="button"
          className="v2a-tombol besar"
          onClick={() => pindah(-1)}
          disabled={indeks === 0}
        >
          ← Sebelumnya
        </button>
        <button type="button" className="v2a-tombol besar" onClick={toggleJawaban}>
          {tampilJawaban ? 'Sembunyikan jawaban' : 'Tampilkan jawaban'}
        </button>
        <button
          type="button"
          className="v2a-tombol besar primer"
          onClick={() => pindah(1)}
          disabled={indeks === soal.length - 1}
        >
          Berikutnya →
        </button>
      </div>

      {errorProgres && (
        <div role="alert" className="v2a-pesan error">
          {errorProgres}
        </div>
      )}
    </div>
  )
}
