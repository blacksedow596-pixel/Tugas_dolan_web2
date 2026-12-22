import { pool } from '../config/db.js';

const KOLOM = `s.*, k.judul AS kuis_judul, kl.nama AS kelas_nama,
  (SELECT COUNT(*) FROM peserta_sesi p WHERE p.sesi_id = s.id) AS jumlah_peserta`;
const DARI = `FROM sesi s
  JOIN kuis k ON k.id = s.kuis_id
  JOIN kelas kl ON kl.id = s.kelas_id`;

function keJson(baris) {
  return {
    id: baris.id,
    nama: baris.nama,
    kuisId: baris.kuis_id,
    kuisJudul: baris.kuis_judul,
    kelasId: baris.kelas_id,
    kelasNama: baris.kelas_nama,
    template: baris.template,
    mode: baris.mode,
    jumlahSoal: baris.jumlah_soal,
    durasiDetik: baris.durasi_detik === null || baris.durasi_detik === undefined ? null : Number(baris.durasi_detik),
    kodeRoom: baris.kode_room,
    status: baris.status,
    diarsipkan: Boolean(baris.diarsipkan),
    jadwal: baris.jadwal,
    mulaiAt: baris.mulai_at,
    selesaiAt: baris.selesai_at,
    jumlahPeserta: Number(baris.jumlah_peserta),
  };
}

export async function daftar(guruId, { status, kodeRoom, arsip = 'false' }) {
  let sql = `SELECT ${KOLOM} ${DARI} WHERE s.guru_id = ?`;
  const params = [guruId];
  if (arsip === 'false') {
    sql += ' AND s.diarsipkan = FALSE';
  } else if (arsip === 'true') {
    sql += ' AND s.diarsipkan = TRUE';
  }
  if (status) {
    sql += ' AND s.status = ?';
    params.push(status);
  }
  if (kodeRoom) {
    sql += ' AND s.kode_room = ?';
    params.push(kodeRoom);
  }
  sql += ` ORDER BY s.diarsipkan ASC, FIELD(s.status, 'berlangsung', 'terjadwal', 'draf', 'selesai'),
                    s.jadwal IS NULL, s.jadwal, s.id DESC`;
  const [baris] = await pool.query(sql, params);
  return baris.map(keJson);
}

export async function cariById(id) {
  const [baris] = await pool.query(`SELECT ${KOLOM} ${DARI} WHERE s.id = ?`, [id]);
  if (baris.length === 0) return null;
  return { ...keJson(baris[0]), guruId: baris[0].guru_id };
}

export async function buat(guruId, data, kodeRoom) {
  const [hasil] = await pool.query(
    `INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, jumlah_soal, durasi_detik, kode_room, status, jadwal)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [guruId, data.kuisId, data.kelasId, data.nama, data.template, data.mode,
      data.jumlahSoal, data.durasiDetik ?? null, kodeRoom, data.status, data.jadwal]
  );
  return hasil.insertId;
}

// catatMulai / catatSelesai = true bila status baru saja berubah, agar waktunya dicatat.
export async function ubah(id, guruId, data, { catatMulai, catatSelesai }) {
  await pool.query(
    `UPDATE sesi
        SET kuis_id = ?, kelas_id = ?, nama = ?, template = ?, mode = ?, jumlah_soal = ?,
            durasi_detik = ?, status = ?, jadwal = ?,
            mulai_at = IF(?, NOW(), mulai_at),
            selesai_at = IF(?, NOW(), selesai_at)
      WHERE id = ? AND guru_id = ?`,
    [data.kuisId, data.kelasId, data.nama, data.template, data.mode, data.jumlahSoal,
      data.durasiDetik ?? null, data.status, data.jadwal, catatMulai, catatSelesai, id, guruId]
  );
}

export async function setArsip(id, guruId, diarsipkan) {
  await pool.query(
    'UPDATE sesi SET diarsipkan = ? WHERE id = ? AND guru_id = ?',
    [Boolean(diarsipkan), id, guruId]
  );
}

export async function hapus(id, guruId) {
  await pool.query('DELETE FROM sesi WHERE id = ? AND guru_id = ?', [id, guruId]);
}

// Dipakai sebelum menghapus kuis/kelas: sesi memakai foreign key tanpa CASCADE.
export async function hitungPemakaian(kolom, id) {
  const kolomBoleh = { kuis: 'kuis_id', kelas: 'kelas_id' };
  const [baris] = await pool.query(
    `SELECT COUNT(*) AS total, COALESCE(SUM(status = 'berlangsung'), 0) AS berlangsung
       FROM sesi WHERE ${kolomBoleh[kolom]} = ?`,
    [id]
  );
  return { total: Number(baris[0].total), berlangsung: Number(baris[0].berlangsung) };
}

// Papan Rebut Sawah 5×5 dengan nilai petak 100/200/300 dan lumbung 500.
export async function buatPetak(sesiId) {
  const pilihanNilai = [100, 100, 200, 200, 300, 500];
  const nilai = [];
  for (let baris = 1; baris <= 5; baris++) {
    for (let kolom = 1; kolom <= 5; kolom++) {
      const isLumbungTengah = baris === 3 && kolom === 3;
      const acak = isLumbungTengah
        ? 500
        : pilihanNilai[Math.floor(Math.random() * pilihanNilai.length)];
      nilai.push([sesiId, baris, kolom, acak]);
    }
  }
  await pool.query('INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai) VALUES ?', [nilai]);
}

export async function cariPetakById(sesiId, petakId) {
  const [baris] = await pool.query(
    'SELECT id, sesi_id, baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE id = ? AND sesi_id = ?',
    [petakId, sesiId]
  );
  if (baris.length === 0) return null;
  const b = baris[0];
  return {
    id: b.id,
    sesiId: b.sesi_id,
    baris: b.baris,
    kolom: b.kolom,
    nilai: b.nilai,
    timPemilik: b.tim_pemilik,
  };
}

export async function klaimPetak(sesiId, petakId, timPemilik) {
  await pool.query(
    'UPDATE petak_sawah SET tim_pemilik = ? WHERE id = ? AND sesi_id = ?',
    [timPemilik, petakId, sesiId]
  );
  return cariPetakById(sesiId, petakId);
}

export async function statistikSoal(sesiId, soalId) {
  const [baris] = await pool.query(
    `SELECT o.huruf, COUNT(j.id) AS jumlah
       FROM opsi o
       LEFT JOIN jawaban j ON j.opsi_id = o.id AND j.sesi_id = ? AND j.soal_id = ?
      WHERE o.soal_id = ?
      GROUP BY o.id, o.huruf
      ORDER BY o.huruf`,
    [sesiId, soalId, soalId]
  );
  const [[totalRow]] = await pool.query(
    'SELECT COUNT(DISTINCT siswa_id) AS total FROM jawaban WHERE sesi_id = ? AND soal_id = ?',
    [sesiId, soalId]
  );
  const distribusi = {};
  baris.forEach((b) => {
    distribusi[b.huruf] = Number(b.jumlah);
  });
  return {
    soalId,
    totalJawaban: Number(totalRow?.total ?? 0),
    distribusi,
  };
}

export async function ambilPetak(sesiId) {
  const [baris] = await pool.query(
    'SELECT id, baris, kolom, nilai, tim_pemilik FROM petak_sawah WHERE sesi_id = ? ORDER BY baris, kolom',
    [sesiId]
  );
  return baris.map((b) => ({
    id: b.id,
    baris: b.baris,
    kolom: b.kolom,
    nilai: b.nilai,
    timPemilik: b.tim_pemilik,
  }));
}

export async function ambilPeserta(sesiId) {
  const [baris] = await pool.query(
    `SELECT p.siswa_id, s.nama, p.tim, p.poin, p.tereliminasi
       FROM peserta_sesi p JOIN siswa s ON s.id = p.siswa_id
      WHERE p.sesi_id = ?
      ORDER BY p.poin DESC, s.nama`,
    [sesiId]
  );
  return baris.map((b) => ({
    siswaId: b.siswa_id,
    nama: b.nama,
    tim: b.tim,
    poin: b.poin,
    tereliminasi: Boolean(b.tereliminasi),
  }));
}
