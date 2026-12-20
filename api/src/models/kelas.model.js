import { pool } from '../config/db.js';

function keJson(baris) {
  return {
    id: baris.id,
    nama: baris.nama,
    tahunAjaran: baris.tahun_ajaran,
    kodeGabung: baris.kode_gabung,
    jumlahSiswa: Number(baris.jumlah_siswa ?? 0),
  };
}

export async function daftar(guruId) {
  const [baris] = await pool.query(
    `SELECT k.*, COUNT(s.id) AS jumlah_siswa
       FROM kelas k
       LEFT JOIN siswa s ON s.kelas_id = k.id
      WHERE k.guru_id = ?
      GROUP BY k.id
      ORDER BY k.nama`,
    [guruId]
  );
  return baris.map(keJson);
}

export async function cariById(id) {
  const [baris] = await pool.query(
    `SELECT k.*, (SELECT COUNT(*) FROM siswa s WHERE s.kelas_id = k.id) AS jumlah_siswa
       FROM kelas k WHERE k.id = ?`,
    [id]
  );
  if (baris.length === 0) return null;
  return { ...keJson(baris[0]), guruId: baris[0].guru_id };
}

export async function buat(guruId, { nama, tahunAjaran }, kodeGabung) {
  const [hasil] = await pool.query(
    'INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung) VALUES (?, ?, ?, ?)',
    [guruId, nama, tahunAjaran, kodeGabung]
  );
  return hasil.insertId;
}

export async function ubah(id, guruId, { nama, tahunAjaran }) {
  await pool.query(
    'UPDATE kelas SET nama = ?, tahun_ajaran = ? WHERE id = ? AND guru_id = ?',
    [nama, tahunAjaran, id, guruId]
  );
}

export async function hapus(id, guruId) {
  await pool.query('DELETE FROM kelas WHERE id = ? AND guru_id = ?', [id, guruId]);
}
