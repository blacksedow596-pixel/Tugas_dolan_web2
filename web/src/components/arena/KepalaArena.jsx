import { useState } from 'react'
import { labelStatus, labelTemplate, warnaStatus } from '../../utils/format.js'

// Bagian atas halaman arena: nama sesi, kode room, dan tombol mulai/selesai (identik v2).
export default function KepalaArena({ sesi, onUbahStatus, onSelesai, onKembali }) {
  const [error, setError] = useState('')
  const [sibuk, setSibuk] = useState(false)

  async function ubah(status) {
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
                Mulai sesi
              </button>
            )}
            {sesi.status === 'berlangsung' && (
              <button
                type="button"
                className="v2a-tombol besar"
                disabled={sibuk}
                onClick={() => window.confirm('Selesaikan sesi ini?') && ubah('selesai')}
              >
                Selesaikan sesi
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
