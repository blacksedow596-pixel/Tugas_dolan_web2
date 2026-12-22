import { useState } from 'react'
import { namaTim, warnaTim } from '../../utils/format.js'

const URUTAN_TIM = ['A', 'B', 'C', 'D']

// Papan Rebut Sawah 5×5 dengan tim sungai Sumatera Selatan (Komering, Ogan, Lematang, Musi).
export default function PapanSawah({ petak = [], peserta = [], onKlaimPetak }) {
  const [timAktif, setTimAktif] = useState('A')
  const [sibukId, setSibukId] = useState(null)
  const [pesanError, setPesanError] = useState('')

  const skorTim = { A: 0, B: 0, C: 0, D: 0 }
  const jumlahPetakTim = { A: 0, B: 0, C: 0, D: 0 }
  let petakTerisi = 0

  petak.forEach((p) => {
    if (p.timPemilik && skorTim[p.timPemilik] !== undefined) {
      skorTim[p.timPemilik] += Number(p.nilai) || 0
      jumlahPetakTim[p.timPemilik] += 1
      petakTerisi += 1
    }
  })

  const anggotaTim = { A: [], B: [], C: [], D: [] }
  peserta.forEach((p) => {
    if (p.tim && anggotaTim[p.tim]) {
      anggotaTim[p.tim].push(p.nama)
    }
  })

  const semuaTerisi = petak.length > 0 && petakTerisi === petak.length
  const peringkatTim = [...URUTAN_TIM].sort((a, b) => skorTim[b] - skorTim[a])
  const pemenang = semuaTerisi ? peringkatTim[0] : null

  async function klikPetak(p) {
    if (!onKlaimPetak || sibukId) return
    setPesanError('')

    if (p.timPemilik && p.timPemilik !== timAktif) {
      setPesanError(
        `Petak ini sudah dimiliki tim ${namaTim[p.timPemilik] || p.timPemilik}. Pilih petak lain.`,
      )
      return
    }

    const berikutnya = p.timPemilik === timAktif ? null : timAktif
    setSibukId(p.id)
    try {
      await onKlaimPetak(p.id, berikutnya)
    } catch (err) {
      setPesanError(err.message || 'Gagal memperbarui petak.')
    } finally {
      setSibukId(null)
    }
  }

  return (
    <div className="v2a-sawah-wrap">
      {pemenang && (
        <div
          className="v2a-pesan"
          style={{
            marginBottom: 10,
            background: '#ECFDF5',
            border: '1px solid #6EE7B7',
            color: '#065F46',
            fontWeight: 700,
          }}
        >
          Semua petak terisi! Pemenang: Tim {namaTim[pemenang]} ({skorTim[pemenang]} poin)
        </div>
      )}

      {onKlaimPetak && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {URUTAN_TIM.map((kode) => {
            const aktif = timAktif === kode
            return (
              <button
                key={kode}
                type="button"
                onClick={() => {
                  setTimAktif(kode)
                  setPesanError('')
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: 999,
                  border: aktif ? `2px solid ${warnaTim[kode]}` : '1.5px solid #d1d5db',
                  background: aktif ? warnaTim[kode] : '#fff',
                  color: aktif ? '#fff' : '#1f2937',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  minHeight: 36,
                }}
              >
                {namaTim[kode]}
              </button>
            )
          })}
        </div>
      )}

      <div className="v2a-papan-sawah" role="grid" aria-label="Papan Rebut Sawah 5 kali 5">
        {petak.map((p) => {
          const isLumbung = Number(p.nilai) >= 500
          const namaPemilik = p.timPemilik ? namaTim[p.timPemilik] || p.timPemilik : ''
          return (
            <button
              type="button"
              key={p.id || `${p.baris}-${p.kolom}`}
              className={`v2a-petak ${p.timPemilik ? 'dimiliki' : ''}`}
              role="gridcell"
              disabled={!onKlaimPetak || sibukId === p.id}
              onClick={() => klikPetak(p)}
              title={`Baris ${p.baris}, kolom ${p.kolom}: ${p.nilai} poin${isLumbung ? ' (Lumbung)' : ''}${
                namaPemilik ? ` — Tim ${namaPemilik}` : ''
              }`}
              style={
                p.timPemilik
                  ? {
                      background: warnaTim[p.timPemilik],
                      borderColor: warnaTim[p.timPemilik],
                      color: '#fff',
                      cursor: onKlaimPetak ? 'pointer' : 'default',
                    }
                  : {
                      cursor: onKlaimPetak ? 'pointer' : 'default',
                      borderColor: isLumbung ? '#d97706' : undefined,
                      background: isLumbung ? '#fffbeb' : undefined,
                    }
              }
            >
              <span>{p.nilai}</span>
              {isLumbung && !p.timPemilik && (
                <small className="v2a-petak-tim" style={{ color: '#b45309' }}>
                  Lumbung
                </small>
              )}
              {p.timPemilik && <small className="v2a-petak-tim">{namaPemilik}</small>}
            </button>
          )
        })}
      </div>

      {pesanError && (
        <div role="alert" className="v2a-pesan error" style={{ marginTop: 8 }}>
          {pesanError}
        </div>
      )}

      <div className="v2a-legenda-tim">
        {URUTAN_TIM.map((tim) => (
          <span
            key={tim}
            className="v2a-legenda-item"
            title={
              anggotaTim[tim].length
                ? `Anggota: ${anggotaTim[tim].join(', ')}`
                : 'Belum ada anggota'
            }
          >
            <span className="v2a-chip-tim" style={{ background: warnaTim[tim] }}>
              {tim}
            </span>
            <span>
              {namaTim[tim]} <strong>({skorTim[tim]})</strong>
              {anggotaTim[tim].length > 0 && (
                <small style={{ marginLeft: 4, opacity: 0.7 }}>
                  · {anggotaTim[tim].length} org
                </small>
              )}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
