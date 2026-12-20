import { useCallback, useEffect, useState } from 'react'
import Hitungmundur from './Hitungmundur.jsx'

// Menampilkan soal sesi satu per satu di SmartBoard dengan navigasi manual & pintasan keyboard (identik v2).
export default function PanelSoal({ soal = [], progres, onUbahProgres, durasiSesi }) {
  const [indeks, setIndeks] = useState(() => {
    const aktif = soal.findIndex((item) => item.id === progres?.soalId)
    return aktif >= 0 ? aktif : 0
  })
  const [progresAktif, setProgresAktif] = useState(progres)
  const [tampilJawaban, setTampilJawaban] = useState(Boolean(progres?.jawabanDitampilkan))
  const [errorProgres, setErrorProgres] = useState('')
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

  const pindah = useCallback(
    (arah) => {
      setIndeks((i) => Math.min(Math.max(i + arah, 0), Math.max(0, soal.length - 1)))
      setTampilJawaban(false)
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

  return (
    <div className="v2a-panel-soal">
      <div className="v2a-soal-meta-row">
        <div className="v2a-redup v2a-soal-counter">
          Soal {indeks + 1} dari {soal.length} · <strong>{sekarang.bloom}</strong> · {durasiSoal} dtk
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
          {(sekarang.opsi || []).map((o) => (
            <button
              key={o.id || o.huruf}
              type="button"
              onClick={toggleJawaban}
              className={`v2a-opsi-arena ${tampilJawaban && o.kunci ? 'benar' : ''} ${
                tampilJawaban && !o.kunci ? 'redam' : ''
              }`}
            >
              <span className="v2a-huruf">{o.huruf}</span>
              <span className="v2a-opsi-teks">{o.teks}</span>
            </button>
          ))}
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
