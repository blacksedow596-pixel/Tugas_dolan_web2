import { useState } from 'react'
import { labelStatus, labelTemplate, warnaStatus } from '../../utils/format.js'

// Bagian atas halaman arena: nama sesi, kode room, jumlah peserta, dan tombol mulai/selesai.
export default function KepalaArena({
  sesi,
  jumlahPeserta = 0,
  onUbahStatus,
  onSelesai,
  onKembali,
}) {
  const [error, setError] = useState('')
  const [sibuk, setSibuk] = useState(false)

  async function ubah(status) {
    if (status === 'berlangsung' && jumlahPeserta === 0) {
      const lanjut = window.confirm(
        'Belum ada peserta yang bergabung ke sesi ini. Tetap mulai sesi sekarang?',
      )
      if (!lanjut) return
    }
    setError('')
    setSibuk(true)
    try {
      await onUbahStatus(status)
      if (status === 'selesai') onSelesai?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSibuk(false)
    }
  }

  const badge = warnaStatus[sesi.status] || warnaStatus.draf

  return (
    <div className="v2a-kepala">
      <div className="v2a-kepala-row">
        <div className="v2a-kepala-info">
          <div className="v2a-baris">
            <span
              className="v2a-lencana"
              style={{ background: badge.latar, color: badge.teks }}
            >
              {labelStatus[sesi.status] || sesi.status}
            </span>
            <span className="v2a-lencana template">
              {labelTemplate[sesi.template] || sesi.template}
            </span>
            <span className="v2a-redup">{sesi.kelasNama}</span>
            <span className="v2a-lencana" style={{ background: '#EEF2FF', color: '#3730A3' }}>
              {jumlahPeserta} peserta
            </span>
          </div>
          <h1 className="v2a-kepala-title">{sesi.nama}</h1>
          <div className="v2a-redup">
            {sesi.kuisJudul}
            {sesi.durasiDetik ? ` · ${sesi.durasiDetik} detik/soal` : ''}
          </div>
        </div>

        <div className="v2a-kepala-kanan">
          <div className="v2a-kode-box">
            <div className="v2a-redup v2a-kecil">Gabung lewat aplikasi DOLAN dengan kode</div>
            <div className="v2a-kode-room">{sesi.kodeRoom}</div>
          </div>

          <div className="v2a-kepala-btns">
            {['draf', 'terjadwal'].includes(sesi.status) && (
              <button
                type="button"
                className="v2a-tombol primer besar"
                disabled={sibuk}
                onClick={() => ubah('berlangsung')}
              >
                {sibuk ? 'Memulai…' : 'Mulai sesi'}
              </button>
            )}
            {sesi.status === 'berlangsung' && (
              <button
                type="button"
                className="v2a-tombol besar"
                disabled={sibuk}
                onClick={() => window.confirm('Selesaikan sesi ini dan lihat podium?') && ubah('selesai')}
              >
                {sibuk ? 'Mengakhiri…' : 'Selesaikan sesi'}
              </button>
            )}
            {onKembali && (
              <button type="button" className="v2a-tombol" onClick={onKembali}>
                Pilih sesi lain
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="v2a-pesan error" style={{ marginTop: 12 }}>
          {error}
        </div>
      )}
    </div>
  )
}
