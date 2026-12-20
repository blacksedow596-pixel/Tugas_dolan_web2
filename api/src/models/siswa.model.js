import { pool } from '../config/db.js';

function keJson(baris) {
  return {
    id: baris.id,
    kelasId: baris.kelas_id,
    nama: baris.nama,
    nis: baris.nis,
    timDefault: baris.tim_default,
    loginTerakhir: baris.login_terakhir,
    statusAkun: baris.login_terakhir ? 'aktif' : 'belum_masuk',
  };
}

export async function daftarByKelas(kelasId) {
  const [baris] = await pool.query(
    'SELECT * FROM siswa WHERE kelas_id = ? ORDER BY nama',
    [kelasId]
  );
  return baris.map(keJson);
}

// Kepemilikan siswa dilihat dari guru pemilik kelasnya.
export async function cariById(id) {
  const [baris] = await pool.query(
    'SELECT s.*, k.guru_id FROM siswa s JOIN kelas k ON k.id = s.kelas_id WHERE s.id = ?',
    [id]
  );
  if (baris.length === 0) return null;
  return { ...keJson(baris[0]), guruId: baris[0].guru_id };
}

// Untuk cek NIS unik dalam satu kelas. kecualiId dipakai saat mengubah siswa.
export async function nisDipakai(kelasId, nis, kecualiId = 0) {
  const [baris] = await pool.query(
    'SELECT id FROM siswa WHERE kelas_id = ? AND nis = ? AND id <> ?',
    [kelasId, nis, kecualiId]
  );
  return baris.length > 0;
}

export async function buat(kelasId, { nama, nis, timDefault }) {
  const [hasil] = await pool.query(
    'INSERT INTO siswa (kelas_id, nama, nis, tim_default) VALUES (?, ?, ?, ?)',
    [kelasId, nama, nis, timDefault]
  );
  return hasil.insertId;
}

export async function ubah(id, guruId, { nama, nis, timDefault }) {
  await pool.query(
    `UPDATE siswa s JOIN kelas k ON k.id = s.kelas_id
        SET s.nama = ?, s.nis = ?, s.tim_default = ?
      WHERE s.id = ? AND k.guru_id = ?`,
    [nama, nis, timDefault, id, guruId]
  );
}

export async function hapus(id, guruId) {
  await pool.query(
    'DELETE s FROM siswa s JOIN kelas k ON k.id = s.kelas_id WHERE s.id = ? AND k.guru_id = ?',
    [id, guruId]
  );
}

export async function ubahTim(id, tim) {
  await pool.query('UPDATE siswa SET tim_default = ? WHERE id = ?', [tim, id]);
}
