import { pool } from '../config/db.js';

// Filter bersama untuk semua query jawaban di laporan kelas.
// Mengembalikan potongan SQL "WHERE ..." dan parameternya.
function filterJawaban(kelasId, { kuisId, dari, sampai }) {
  let where = 'WHERE sw.kelas_id = ?';
  const params = [kelasId];
  if (kuisId) {
    where += ' AND so.kuis_id = ?';
    params.push(kuisId);
  }
  if (dari) {
    where += ' AND j.created_at >= ?';
    params.push(dari);
  }
  if (sampai) {
    where += ' AND j.created_at < DATE_ADD(?, INTERVAL 1 DAY)';
    params.push(sampai);
  }
  return { where, params };
}

const DARI_JAWABAN = `FROM jawaban j
  JOIN siswa sw ON sw.id = j.siswa_id
  JOIN soal so ON so.id = j.soal_id`;

function persen(benar, jumlah) {
  return jumlah === 0 ? 0 : Math.round((benar / jumlah) * 100);
}

export async function akurasiPerBloom(kelasId, filter) {
  const { where, params } = filterJawaban(kelasId, filter);
  const [baris] = await pool.query(
    `SELECT so.bloom, COUNT(*) AS jumlah, SUM(j.benar) AS benar
       ${DARI_JAWABAN} ${where}
      GROUP BY so.bloom`,
    params
  );
  // Selalu kembalikan C1–C6 agar grafik di web tidak bolong.
  return ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].map((bloom) => {
    const b = baris.find((x) => x.bloom === bloom);
    const jumlah = b ? Number(b.jumlah) : 0;
    const benar = b ? Number(b.benar) : 0;
    return { bloom, jumlahJawaban: jumlah, benar, akurasi: persen(benar, jumlah) };
  });
}

export async function akurasiPerSiswa(kelasId, filter) {
  const { where, params } = filterJawaban(kelasId, filter);
  const [baris] = await pool.query(
    `SELECT sw.id, sw.nama, sw.nis, COUNT(*) AS jumlah, SUM(j.benar) AS benar
       ${DARI_JAWABAN} ${where}
      GROUP BY sw.id
      ORDER BY SUM(j.benar) / COUNT(*) ASC, sw.nama`,
    params
  );
  return baris.map((b) => ({
    id: b.id,
    nama: b.nama,
    nis: b.nis,
    jumlahJawaban: Number(b.jumlah),
    akurasi: persen(Number(b.benar), Number(b.jumlah)),
  }));
}

export async function soalTersulit(kelasId, filter, batas = 5) {
  const { where, params } = filterJawaban(kelasId, filter);
  const [baris] = await pool.query(
    `SELECT so.id, so.teks, so.bloom, COUNT(*) AS jumlah, SUM(j.benar) AS benar
       ${DARI_JAWABAN} ${where}
      GROUP BY so.id
      ORDER BY SUM(j.benar) / COUNT(*) ASC, COUNT(*) DESC
      LIMIT ?`,
    [...params, batas]
  );
  return baris.map((b) => ({
    id: b.id,
    teks: b.teks,
    bloom: b.bloom,
    jumlahJawaban: Number(b.jumlah),
    akurasi: persen(Number(b.benar), Number(b.jumlah)),
  }));
}

export async function jumlahSesiSelesai(kelasId, { kuisId, dari, sampai }) {
  let sql = "SELECT COUNT(*) AS jumlah FROM sesi WHERE kelas_id = ? AND status = 'selesai'";
  const params = [kelasId];
  if (kuisId) {
    sql += ' AND kuis_id = ?';
    params.push(kuisId);
  }
  if (dari) {
    sql += ' AND COALESCE(mulai_at, jadwal) >= ?';
    params.push(dari);
  }
  if (sampai) {
    sql += ' AND COALESCE(mulai_at, jadwal) < DATE_ADD(?, INTERVAL 1 DAY)';
    params.push(sampai);
  }
  const [baris] = await pool.query(sql, params);
  return Number(baris[0].jumlah);
}
