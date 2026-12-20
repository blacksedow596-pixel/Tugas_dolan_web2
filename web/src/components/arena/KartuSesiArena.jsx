import { formatTanggalWaktu, labelStatus, labelTemplate, warnaStatus } from '../../utils/format.js'

export default function KartuSesiArena({ sesi, onBuka, sedangMemproses }) {
  const badge = warnaStatus[sesi.status] || warnaStatus.draf

  return (
    <article className="v2a-kartu v2a-kartu-sesi">
      <div className="v2a-baris">
        <span className="v2a-lencana" style={{ background: badge.latar, color: badge.teks }}>
          {labelStatus[sesi.status] || sesi.status}
        </span>
        <span className={`v2a-lencana ${sesi.template === 'rebut_sawah' ? 'sawah' : 'template'}`}>
          {labelTemplate[sesi.template] || sesi.template}
        </span>
        {sesi.durasiDetik && (
          <span className="v2a-redup v2a-kecil" style={{ marginLeft: 'auto' }}>
            {sesi.durasiDetik} dtk/soal
          </span>
        )}
      </div>

      <h2 className="v2a-kartu-sesi-title">{sesi.nama}</h2>
      <div className="v2a-redup">
        {sesi.kelasNama} · {sesi.kuisJudul} · {sesi.jumlahSoal} soal
      </div>
      {sesi.jadwal && <div className="v2a-redup v2a-kecil">{formatTanggalWaktu(sesi.jadwal)}</div>}

      <div>
        <div className="v2a-redup v2a-kecil">Kode room</div>
        <div className="v2a-kode-room">{sesi.kodeRoom}</div>
      </div>

      <button
        type="button"
        className="v2a-tombol primer besar"
        onClick={() => onBuka(sesi)}
        disabled={sedangMemproses}
        style={{ width: '100%' }}
      >
        {sesi.status === 'berlangsung' ? 'Buka arena' : 'Mulai sekarang'}
      </button>
    </article>
  )
}
