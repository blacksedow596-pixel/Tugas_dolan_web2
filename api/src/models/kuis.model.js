import { pool } from '../config/db.js';

// Persen per kelompok Bloom: rendah = C1–C2, sedang = C3, hots = C4–C6.
function hitungSebaran(rendah, sedang, hots) {
  const total = rendah + sedang + hots;
  if (total === 0) return { rendah: 0, sedang: 0, hots: 0 };
  return {
    rendah: Math.round((rendah / total) * 100),
    sedang: Math.round((sedang / total) * 100),
    hots: Math.round((hots / total) * 100),
  };
}

function keJson(baris) {
  return {
    id: baris.id,
    judul: baris.judul,
    mapel: baris.mapel,
    bab: baris.bab,
    kelasSasaran: baris.kelas_sasaran,
    status: baris.status,
    diarsipkan: Boolean(baris.diarsipkan),
    createdAt: baris.created_at,
  };
}

export async function daftar(guruId, { arsip = 'false' } = {}) {
  let filterArsip = 'AND k.diarsipkan = FALSE';
  if (arsip === 'true') filterArsip = 'AND k.diarsipkan = TRUE';
  else if (arsip === 'semua' || arsip === 'all') filterArsip = '';

  const [baris] = await pool.query(
    `SELECT k.id, k.judul, k.mapel, k.bab, k.kelas_sasaran, k.status, k.diarsipkan, k.created_at,
            COUNT(s.id) AS jumlah_soal,
            COALESCE(SUM(s.bloom IN ('C1','C2')), 0) AS rendah,
            COALESCE(SUM(s.bloom = 'C3'), 0) AS sedang,
            COALESCE(SUM(s.bloom IN ('C4','C5','C6')), 0) AS hots
       FROM kuis k
       LEFT JOIN soal s ON s.kuis_id = k.id
      WHERE k.guru_id = ? ${filterArsip}
      GROUP BY k.id
      ORDER BY k.diarsipkan ASC, k.created_at DESC, k.id DESC`,
    [guruId]
  );
  return baris.map((b) => ({
    ...keJson(b),
    jumlahSoal: Number(b.jumlah_soal),
    sebaranBloom: hitungSebaran(Number(b.rendah), Number(b.sedang), Number(b.hots)),
  }));
}

// Mengembalikan kuis beserta guruId (untuk cek kepemilikan) dan jumlah soalnya.
export async function cariById(id) {
  const [baris] = await pool.query(
    `SELECT k.*, (SELECT COUNT(*) FROM soal s WHERE s.kuis_id = k.id) AS jumlah_soal
       FROM kuis k WHERE k.id = ?`,
    [id]
  );
  if (baris.length === 0) return null;
  return { ...keJson(baris[0]), guruId: baris[0].guru_id, jumlahSoal: Number(baris[0].jumlah_soal) };
}

export async function buat(guruId, { judul, mapel, bab, kelasSasaran, status }) {
  const [hasil] = await pool.query(
    'INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status) VALUES (?, ?, ?, ?, ?, ?)',
    [guruId, judul, mapel, bab, kelasSasaran, status]
  );
  return hasil.insertId;
}

export async function ubah(id, guruId, { judul, mapel, bab, kelasSasaran, status }) {
  await pool.query(
    `UPDATE kuis SET judul = ?, mapel = ?, bab = ?, kelas_sasaran = ?, status = ?
      WHERE id = ? AND guru_id = ?`,
    [judul, mapel, bab, kelasSasaran, status, id, guruId]
  );
}

export async function setArsip(id, guruId, diarsipkan) {
  await pool.query(
    'UPDATE kuis SET diarsipkan = ? WHERE id = ? AND guru_id = ?',
    [Boolean(diarsipkan), id, guruId]
  );
}

export async function hapus(id, guruId) {
  await pool.query('DELETE FROM kuis WHERE id = ? AND guru_id = ?', [id, guruId]);
}
