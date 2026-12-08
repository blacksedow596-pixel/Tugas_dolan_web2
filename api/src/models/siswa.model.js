import pool from '../config/db.js'

export async function daftarSiswaKelas(kelasId) {
  const [rows] = await pool.query('SELECT * FROM siswa WHERE kelas_id = ? ORDER BY nama ASC', [
    kelasId,
  ])
  return rows
}

export async function tambahSiswa({ kelasId, nama, nis, timDefault }) {
  const [result] = await pool.query(
    'INSERT INTO siswa (kelas_id, nama, nis, tim_default) VALUES (?, ?, ?, ?)',
    [kelasId, nama, nis, timDefault || 'A'],
  )
  const [rows] = await pool.query('SELECT * FROM siswa WHERE id = ?', [result.insertId])
  return rows[0]
}

export async function ubahSiswa(id, { nama, nis, timDefault }) {
  await pool.query('UPDATE siswa SET nama = ?, nis = ?, tim_default = ? WHERE id = ?', [
    nama,
    nis,
    timDefault || 'A',
    id,
  ])
  const [rows] = await pool.query('SELECT * FROM siswa WHERE id = ?', [id])
  return rows[0] || null
}

export async function hapusSiswa(id) {
  const [result] = await pool.query('DELETE FROM siswa WHERE id = ?', [id])
  return result.affectedRows > 0
}
