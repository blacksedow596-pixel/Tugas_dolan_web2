import pool from '../config/db.js'

export async function daftarKuis(guruId) {
  const [rows] = await pool.query(
    `SELECT k.*, COUNT(s.id) AS jumlah_soal
     FROM kuis k
     LEFT JOIN soal s ON s.kuis_id = k.id
     WHERE k.guru_id = ?
     GROUP BY k.id
     ORDER BY k.id DESC`,
    [guruId],
  )
  return rows
}

export async function detailKuis(id, guruId) {
  const [kuisRows] = await pool.query('SELECT * FROM kuis WHERE id = ? AND guru_id = ? LIMIT 1', [
    id,
    guruId,
  ])
  if (!kuisRows[0]) return null

  const [soalRows] = await pool.query('SELECT * FROM soal WHERE kuis_id = ? ORDER BY id ASC', [id])
  for (const s of soalRows) {
    const [opsiRows] = await pool.query('SELECT * FROM opsi WHERE soal_id = ? ORDER BY huruf ASC', [
      s.id,
    ])
    s.opsi = opsiRows
  }
  return { ...kuisRows[0], soal: soalRows }
}

export async function buatKuis({ guruId, judul, mapel, bab, kelasSasaran, status }) {
  const [result] = await pool.query(
    'INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status) VALUES (?, ?, ?, ?, ?, ?)',
    [guruId, judul, mapel, bab, kelasSasaran || 'XI IPA 2', status || 'siap'],
  )
  const [rows] = await pool.query('SELECT * FROM kuis WHERE id = ?', [result.insertId])
  return rows[0]
}

export async function ubahKuis(id, guruId, { judul, mapel, bab, kelasSasaran, status }) {
  await pool.query(
    'UPDATE kuis SET judul = ?, mapel = ?, bab = ?, kelas_sasaran = ?, status = ? WHERE id = ? AND guru_id = ?',
    [judul, mapel, bab, kelasSasaran, status, id, guruId],
  )
  const [rows] = await pool.query('SELECT * FROM kuis WHERE id = ? AND guru_id = ?', [id, guruId])
  return rows[0] || null
}

export async function hapusKuis(id, guruId) {
  const [result] = await pool.query('DELETE FROM kuis WHERE id = ? AND guru_id = ?', [id, guruId])
  return result.affectedRows > 0
}
