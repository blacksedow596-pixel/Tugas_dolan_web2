import pool from '../config/db.js'

function buatKodeRoom() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

async function resolveKelasId(guruId, kelasId, kelasNama) {
  if (kelasId && !Number.isNaN(Number(kelasId))) return Number(kelasId)
  if (kelasNama) {
    const [found] = await pool.query(
      'SELECT id FROM kelas WHERE guru_id = ? AND nama = ? LIMIT 1',
      [guruId, kelasNama],
    )
    if (found[0]) return found[0].id
  }
  const [first] = await pool.query('SELECT id FROM kelas WHERE guru_id = ? ORDER BY id ASC LIMIT 1', [
    guruId,
  ])
  return first[0]?.id || 1
}

export async function daftarSesi(guruId, status) {
  const params = [guruId]
  let where = 'WHERE s.guru_id = ?'
  if (status) {
    where += ' AND s.status = ?'
    params.push(status)
  }

  const [rows] = await pool.query(
    `SELECT s.*,
            k.nama AS kelas_nama,
            ku.bab AS bab,
            (SELECT COUNT(*) FROM soal so WHERE so.kuis_id = s.kuis_id) AS jumlah_soal
     FROM sesi s
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN kuis ku ON ku.id = s.kuis_id
     ${where}
     ORDER BY s.id DESC`,
    params,
  )
  return rows
}

export async function buatSesi({
  guruId,
  kuisId,
  kelasId,
  kelas,
  nama,
  template,
  mode,
  status,
  jadwal,
}) {
  const resolvedKelasId = await resolveKelasId(guruId, kelasId, kelas)
  const kodeRoom = buatKodeRoom()
  const [result] = await pool.query(
    `INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, kode_room, status, jadwal)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      guruId,
      Number(kuisId) || 1,
      resolvedKelasId,
      nama,
      template === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash',
      mode === 'arena' ? 'arena' : 'latihan',
      kodeRoom,
      status || 'terjadwal',
      jadwal || null,
    ],
  )
  const [rows] = await pool.query(
    `SELECT s.*, k.nama AS kelas_nama, ku.bab AS bab,
            (SELECT COUNT(*) FROM soal so WHERE so.kuis_id = s.kuis_id) AS jumlah_soal
     FROM sesi s
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN kuis ku ON ku.id = s.kuis_id
     WHERE s.id = ?`,
    [result.insertId],
  )
  return rows[0]
}

export async function ubahSesi(id, guruId, { nama, template, mode, status, jadwal }) {
  const statusMap = {
    ongoing: 'berlangsung',
    scheduled: 'terjadwal',
    completed: 'selesai',
    draft: 'draf',
  }
  const dbStatus = statusMap[status] || status || 'terjadwal'
  await pool.query(
    `UPDATE sesi
     SET nama = COALESCE(?, nama),
         template = COALESCE(?, template),
         mode = COALESCE(?, mode),
         status = COALESCE(?, status),
         jadwal = COALESCE(?, jadwal)
     WHERE id = ? AND guru_id = ?`,
    [nama || null, template || null, mode || null, dbStatus, jadwal || null, id, guruId],
  )
  const [rows] = await pool.query(
    `SELECT s.*, k.nama AS kelas_nama, ku.bab AS bab,
            (SELECT COUNT(*) FROM soal so WHERE so.kuis_id = s.kuis_id) AS jumlah_soal
     FROM sesi s
     LEFT JOIN kelas k ON k.id = s.kelas_id
     LEFT JOIN kuis ku ON ku.id = s.kuis_id
     WHERE s.id = ? AND s.guru_id = ?`,
    [id, guruId],
  )
  return rows[0] || null
}

export async function hapusSesi(id, guruId) {
  const [result] = await pool.query('DELETE FROM sesi WHERE id = ? AND guru_id = ?', [id, guruId])
  return result.affectedRows > 0
}
