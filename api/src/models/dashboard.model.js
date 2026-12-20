import { pool } from '../config/db.js';

export async function ringkasanSoal(guruId) {
  const [baris] = await pool.query(
    `SELECT COUNT(s.id) AS total,
            COALESCE(SUM(k.status = 'siap'), 0) AS siap,
            COALESCE(SUM(s.bloom IN ('C4','C5','C6')), 0) AS hots
       FROM soal s JOIN kuis k ON k.id = s.kuis_id
      WHERE k.guru_id = ? AND k.diarsipkan = FALSE`,
    [guruId]
  );
  const total = Number(baris[0].total);
  const hots = Number(baris[0].hots);
  return {
    totalSoal: total,
    soalSiap: Number(baris[0].siap),
    persenHots: total === 0 ? 0 : Math.round((hots / total) * 100),
  };
}

export async function soalTerbaru(guruId, batas = 3) {
  const [baris] = await pool.query(
    `SELECT s.id, s.teks, s.tipe, s.bloom, s.created_at, k.id AS kuis_id, k.judul AS kuis_judul
       FROM soal s JOIN kuis k ON k.id = s.kuis_id
      WHERE k.guru_id = ? AND k.diarsipkan = FALSE
      ORDER BY s.created_at DESC, s.id DESC
      LIMIT ?`,
    [guruId, batas]
  );
  return baris.map((b) => ({
    id: b.id,
    teks: b.teks,
    tipe: b.tipe,
    bloom: b.bloom,
    createdAt: b.created_at,
    kuisId: b.kuis_id,
    kuisJudul: b.kuis_judul,
  }));
}

export async function jumlahSesiPerStatus(guruId) {
  const [baris] = await pool.query(
    'SELECT status, COUNT(*) AS jumlah FROM sesi WHERE guru_id = ? AND diarsipkan = FALSE GROUP BY status',
    [guruId]
  );
  const hasil = { draf: 0, terjadwal: 0, berlangsung: 0, selesai: 0 };
  for (const b of baris) hasil[b.status] = Number(b.jumlah);
  return hasil;
}

// Notifikasi beranda: sesi yang sedang berlangsung atau akan datang.
export async function sesiAktif(guruId, batas = 5) {
  const [baris] = await pool.query(
    `SELECT s.id, s.nama, s.status, s.jadwal, s.kode_room, s.template, kl.nama AS kelas_nama
       FROM sesi s JOIN kelas kl ON kl.id = s.kelas_id
      WHERE s.guru_id = ? AND s.diarsipkan = FALSE AND s.status IN ('berlangsung', 'terjadwal')
      ORDER BY FIELD(s.status, 'berlangsung', 'terjadwal'), s.jadwal IS NULL, s.jadwal
      LIMIT ?`,
    [guruId, batas]
  );
  return baris.map((b) => ({
    id: b.id,
    nama: b.nama,
    status: b.status,
    jadwal: b.jadwal,
    kodeRoom: b.kode_room,
    template: b.template,
    kelasNama: b.kelas_nama,
  }));
}
