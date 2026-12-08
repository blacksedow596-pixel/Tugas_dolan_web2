import pool from '../config/db.js'

function buatKodeGabung() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = () => chars[Math.floor(Math.random() * chars.length)]
  return `KLS-${pick()}${pick()}${pick()}`
}

export async function daftarKelas(guruId) {
  const [rows] = await pool.query(
    `SELECT k.*, COUNT(s.id) AS jumlah_siswa
     FROM kelas k
     LEFT JOIN siswa s ON s.kelas_id = k.id
     WHERE k.guru_id = ?
     GROUP BY k.id
     ORDER BY k.id DESC`,
    [guruId],
  )
  return rows
}

export async function buatKelas({ guruId, nama, tahunAjaran }) {
  const kodeGabung = buatKodeGabung()
  const [result] = await pool.query(
    'INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung) VALUES (?, ?, ?, ?)',
    [guruId, nama, tahunAjaran || '2026/2027', kodeGabung],
  )
  const [rows] = await pool.query('SELECT * FROM kelas WHERE id = ?', [result.insertId])
  return rows[0]
}

export async function ubahKelas(id, guruId, { nama, tahunAjaran }) {
  await pool.query('UPDATE kelas SET nama = ?, tahun_ajaran = ? WHERE id = ? AND guru_id = ?', [
    nama,
    tahunAjaran,
    id,
    guruId,
  ])
  const [rows] = await pool.query('SELECT * FROM kelas WHERE id = ? AND guru_id = ?', [id, guruId])
  return rows[0] || null
}

export async function hapusKelas(id, guruId) {
  const [result] = await pool.query('DELETE FROM kelas WHERE id = ? AND guru_id = ?', [id, guruId])
  return result.affectedRows > 0
}
