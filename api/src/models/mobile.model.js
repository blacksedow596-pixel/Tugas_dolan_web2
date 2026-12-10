import pool from '../config/db.js'

export async function masukSiswa(kodeKelas, nis) {
  const [rows] = await pool.query(
    `SELECT sw.id, sw.nama, sw.nis, sw.tim_default AS tim, k.id AS kelas_id, k.nama AS kelas
     FROM siswa sw
     JOIN kelas k ON k.id = sw.kelas_id
     WHERE k.kode_gabung = ? AND sw.nis = ?
     LIMIT 1`,
    [kodeKelas, nis],
  )
  if (!rows[0]) return null
  await pool.query('UPDATE siswa SET login_terakhir = NOW() WHERE id = ?', [rows[0].id])
  return rows[0]
}

export async function berandaSiswa(siswaId, kelasId) {
  const [sesiAktif] = await pool.query(
    "SELECT id, nama, template, mode, kode_room, status FROM sesi WHERE kelas_id = ? AND status IN ('terjadwal', 'berlangsung') ORDER BY id DESC LIMIT 5",
    [kelasId],
  )
  const [latihanTerakhir] = await pool.query(
    'SELECT l.id, k.judul, l.skor, l.mulai_at, l.selesai_at FROM latihan l JOIN kuis k ON k.id = l.kuis_id WHERE l.siswa_id = ? ORDER BY l.id DESC LIMIT 5',
    [siswaId],
  )
  const [stats] = await pool.query(
    'SELECT COUNT(*) AS total_jawaban, COALESCE(ROUND(AVG(benar) * 100), 0) AS akurasi FROM jawaban WHERE siswa_id = ?',
    [siswaId],
  )
  return { sesiAktif, latihanTerakhir, statistik: stats[0] }
}

export async function gabungSesi(kodeRoom, siswaId, tim) {
  const [sesiRows] = await pool.query('SELECT * FROM sesi WHERE kode_room = ? LIMIT 1', [kodeRoom])
  if (!sesiRows[0]) return null
  const sesi = sesiRows[0]
  await pool.query(
    'INSERT IGNORE INTO peserta_sesi (sesi_id, siswa_id, tim, poin) VALUES (?, ?, ?, 0)',
    [sesi.id, siswaId, tim || 'A'],
  )
  return sesi
}

export async function daftarLatihanKelas() {
  const [rows] = await pool.query(
    `SELECT k.id, k.judul, k.mapel, k.bab, COUNT(s.id) AS jumlah_soal
     FROM kuis k
     LEFT JOIN soal s ON s.kuis_id = k.id
     WHERE k.status = 'siap'
     GROUP BY k.id`,
  )
  return rows
}

export async function mulaiLatihan(siswaId, kuisId) {
  const [result] = await pool.query('INSERT INTO latihan (siswa_id, kuis_id, skor) VALUES (?, ?, 0)', [
    siswaId,
    kuisId,
  ])
  const [soalRows] = await pool.query(
    'SELECT id, tipe, teks, bloom, kesulitan, durasi_detik FROM soal WHERE kuis_id = ? ORDER BY id ASC',
    [kuisId],
  )
  for (const s of soalRows) {
    const [opsiRows] = await pool.query(
      'SELECT id, huruf, teks FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
      [s.id],
    )
    s.opsi = opsiRows
  }
  return { percobaanId: result.insertId, soal: soalRows }
}

export async function jawabLatihan({ percobaanId, siswaId, soalId, opsiId, isian, yakin, waktuMs }) {
  const [soalRows] = await pool.query('SELECT id, kuis_id, tipe, pembahasan FROM soal WHERE id = ? LIMIT 1', [
    soalId,
  ])
  if (!soalRows[0]) return null
  const soal = soalRows[0]

  let benar = false
  let savedOpsiId = null
  let savedIsian = null

  if (soal.tipe === 'isian' || (!opsiId && isian !== null && isian !== undefined)) {
    savedIsian = String(isian ?? '').trim()
    const [kunciRows] = await pool.query(
      'SELECT teks FROM opsi WHERE soal_id = ? AND is_kunci = TRUE LIMIT 1',
      [soalId],
    )
    const kunciTeks = String(kunciRows[0]?.teks || '').trim().toLowerCase()
    benar = Boolean(kunciTeks && savedIsian.toLowerCase() === kunciTeks)
  } else {
    const [opsiRows] = await pool.query('SELECT id, is_kunci, huruf FROM opsi WHERE id = ? AND soal_id = ?', [
      opsiId,
      soalId,
    ])
    if (!opsiRows[0]) return null
    savedOpsiId = opsiRows[0].id
    benar = Boolean(opsiRows[0].is_kunci)
  }

  const validYakin = ['ragu', 'cukup', 'yakin'].includes(yakin) ? yakin : 'cukup'
  await pool.query(
    'INSERT INTO jawaban (siswa_id, soal_id, opsi_id, latihan_id, isian, benar, waktu_ms, yakin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [siswaId, soalId, savedOpsiId, percobaanId, savedIsian, benar, Number(waktuMs) || 0, validYakin],
  )

  if (benar) {
    await pool.query('UPDATE latihan SET skor = skor + 100 WHERE id = ? AND siswa_id = ?', [
      percobaanId,
      siswaId,
    ])
  }

  const [[totalSoalRow]] = await pool.query('SELECT COUNT(*) AS total FROM soal WHERE kuis_id = ?', [
    soal.kuis_id,
  ])
  const [[dijawabRow]] = await pool.query(
    'SELECT COUNT(DISTINCT soal_id) AS total FROM jawaban WHERE latihan_id = ?',
    [percobaanId],
  )
  if (totalSoalRow?.total > 0 && dijawabRow?.total >= totalSoalRow.total) {
    await pool.query(
      'UPDATE latihan SET selesai_at = COALESCE(selesai_at, NOW()) WHERE id = ? AND siswa_id = ?',
      [percobaanId, siswaId],
    )
  }

  return { benar, pembahasan: soal.pembahasan || '' }
}

export async function hasilLatihan(percobaanId, siswaId) {
  await pool.query(
    'UPDATE latihan SET selesai_at = COALESCE(selesai_at, NOW()) WHERE id = ? AND siswa_id = ?',
    [percobaanId, siswaId],
  )
  const [latihanRows] = await pool.query(
    'SELECT * FROM latihan WHERE id = ? AND siswa_id = ? LIMIT 1',
    [percobaanId, siswaId],
  )
  if (!latihanRows[0]) return null
  const [bloomRows] = await pool.query(
    `SELECT s.bloom, ROUND(AVG(j.benar) * 100) AS akurasi, COUNT(*) AS total
     FROM jawaban j
     JOIN soal s ON s.id = j.soal_id
     WHERE j.latihan_id = ?
     GROUP BY s.bloom`,
    [percobaanId],
  )
  const [salahRows] = await pool.query(
    'SELECT soal_id FROM jawaban WHERE latihan_id = ? AND benar = FALSE',
    [percobaanId],
  )
  return {
    percobaan: latihanRows[0],
    akurasiPerBloom: bloomRows,
    soalSalah: salahRows.map((r) => r.soal_id),
  }
}

export async function peringkatKelas(kelasId) {
  const [rows] = await pool.query(
    `SELECT sw.id, sw.nama, sw.tim_default AS tim, COALESCE(SUM(ps.poin), 0) AS total_poin
     FROM siswa sw
     LEFT JOIN peserta_sesi ps ON ps.siswa_id = sw.id
     WHERE sw.kelas_id = ?
     GROUP BY sw.id
     ORDER BY total_poin DESC`,
    [kelasId],
  )
  return rows
}
