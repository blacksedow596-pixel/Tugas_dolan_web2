import pool from '../config/db.js'

export async function cariGuruByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM guru WHERE email = ? LIMIT 1', [email])
  return rows[0] || null
}

export async function simpanPairingSmartboard({ guruId, nama, kodePairing }) {
  const [result] = await pool.query(
    'INSERT INTO smartboard (guru_id, nama, kode_pairing, terakhir_aktif) VALUES (?, ?, ?, NOW())',
    [guruId, nama || 'SmartBoard Kelas', kodePairing],
  )
  return { id: result.insertId, guruId, nama: nama || 'SmartBoard Kelas', kodePairing }
}
