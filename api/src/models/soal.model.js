import pool from '../config/db.js'

function normalizeTipe(tipe) {
  const val = String(tipe || '').trim().toLowerCase()
  if (val === 'bs' || val === 'benar_salah' || val === 'benar / salah') return 'bs'
  if (val === 'isian' || val === 'isian singkat') return 'isian'
  return 'pg'
}

export async function daftarSoal(guruId, kuisId) {
  const params = [guruId]
  let where = 'WHERE k.guru_id = ?'
  if (kuisId) {
    where += ' AND s.kuis_id = ?'
    params.push(kuisId)
  }

  const [soalRows] = await pool.query(
    `SELECT s.*, k.judul AS kuis_judul, k.mapel, k.bab
     FROM soal s
     JOIN kuis k ON k.id = s.kuis_id
     ${where}
     ORDER BY s.id DESC`,
    params,
  )

  for (const s of soalRows) {
    const [opsiRows] = await pool.query('SELECT * FROM opsi WHERE soal_id = ? ORDER BY huruf ASC', [
      s.id,
    ])
    s.opsi = opsiRows
  }
  return soalRows
}

export async function simpan({ kuisId, tipe, teks, bloom, kesulitan, durasiDetik, pembahasan, opsi }) {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    const [resSoal] = await conn.query(
      'INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [kuisId, normalizeTipe(tipe), teks, bloom || 'C3', kesulitan || 'sedang', durasiDetik || 30, pembahasan || ''],
    )
    const soalId = resSoal.insertId

    if (Array.isArray(opsi)) {
      for (const o of opsi) {
        await conn.query('INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)', [
          soalId,
          o.huruf,
          o.teks,
          Boolean(o.kunci ?? o.is_kunci),
        ])
      }
    }

    await conn.commit()
    const [rows] = await conn.query('SELECT * FROM soal WHERE id = ?', [soalId])
    const [opsiRows] = await conn.query('SELECT * FROM opsi WHERE soal_id = ? ORDER BY huruf ASC', [soalId])
    return { ...rows[0], opsi: opsiRows }
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

export async function ubah(id, { tipe, teks, bloom, kesulitan, durasiDetik, pembahasan, opsi }) {
  const conn = await pool.getConnection()
  try {
    await conn.beginTransaction()
    await conn.query(
      'UPDATE soal SET tipe = ?, teks = ?, bloom = ?, kesulitan = ?, durasi_detik = ?, pembahasan = ? WHERE id = ?',
      [normalizeTipe(tipe), teks, bloom || 'C3', kesulitan || 'sedang', durasiDetik || 30, pembahasan || '', id],
    )

    if (Array.isArray(opsi)) {
      await conn.query('DELETE FROM opsi WHERE soal_id = ?', [id])
      for (const o of opsi) {
        await conn.query('INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)', [
          id,
          o.huruf,
          o.teks,
          Boolean(o.kunci ?? o.is_kunci),
        ])
      }
    }

    await conn.commit()
    const [rows] = await conn.query('SELECT * FROM soal WHERE id = ?', [id])
    if (!rows[0]) return null
    const [opsiRows] = await conn.query('SELECT * FROM opsi WHERE soal_id = ? ORDER BY huruf ASC', [id])
    return { ...rows[0], opsi: opsiRows }
  } catch (err) {
    await conn.rollback()
    throw err
  } finally {
    conn.release()
  }
}

export async function hapus(id) {
  const [result] = await pool.query('DELETE FROM soal WHERE id = ?', [id])
  return result.affectedRows > 0
}
