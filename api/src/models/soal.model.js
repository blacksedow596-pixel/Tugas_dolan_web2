import { pool } from '../config/db.js';

function soalKeJson(baris) {
  return {
    id: baris.id,
    kuisId: baris.kuis_id,
    tipe: baris.tipe,
    teks: baris.teks,
    bloom: baris.bloom,
    kesulitan: baris.kesulitan,
    durasiDetik: baris.durasi_detik,
    pembahasan: baris.pembahasan,
    createdAt: baris.created_at,
  };
}

// Ambil opsi untuk beberapa soal sekaligus. Hasil: Map soalId -> [opsi].
// denganKunci = false dipakai untuk endpoint siswa agar kunci tidak bocor.
async function ambilOpsi(soalIds, denganKunci) {
  const peta = new Map();
  if (soalIds.length === 0) return peta;
  const [baris] = await pool.query(
    'SELECT id, soal_id, huruf, teks, is_kunci FROM opsi WHERE soal_id IN (?) ORDER BY huruf',
    [soalIds]
  );
  for (const b of baris) {
    const opsi = { id: b.id, huruf: b.huruf, teks: b.teks };
    if (denganKunci) opsi.kunci = Boolean(b.is_kunci);
    if (!peta.has(b.soal_id)) peta.set(b.soal_id, []);
    peta.get(b.soal_id).push(opsi);
  }
  return peta;
}

// Semua soal milik guru (opsional filter kuisId), untuk halaman Bank Soal.
export async function daftarByGuru(guruId, kuisId = null) {
  let sql = `SELECT s.*, k.mapel, k.bab, k.judul AS kuis_judul
               FROM soal s
               JOIN kuis k ON k.id = s.kuis_id
              WHERE k.guru_id = ?`;
  const params = [guruId];
  if (kuisId) {
    sql += ' AND s.kuis_id = ?';
    params.push(kuisId);
  }
  sql += ' ORDER BY s.id DESC';
  const [baris] = await pool.query(sql, params);
  const opsi = await ambilOpsi(baris.map((b) => b.id), true);
  return baris.map((b) => ({
    ...soalKeJson(b),
    mapel: b.mapel,
    bab: b.bab,
    kuisJudul: b.kuis_judul,
    opsi: opsi.get(b.id) || [],
  }));
}

// Untuk guru dan smartboard: lengkap dengan kunci dan pembahasan.
export async function daftarByKuis(kuisId, batas = null) {
  let sql = 'SELECT * FROM soal WHERE kuis_id = ? ORDER BY id';
  const params = [kuisId];
  if (batas) {
    sql += ' LIMIT ?';
    params.push(batas);
  }
  const [baris] = await pool.query(sql, params);
  const opsi = await ambilOpsi(baris.map((b) => b.id), true);
  return baris.map((b) => ({ ...soalKeJson(b), opsi: opsi.get(b.id) || [] }));
}

function soalSiswaKeJson(baris, opsiMap, denganInfoKuis = false) {
  const dasar = {
    id: baris.id,
    tipe: baris.tipe,
    teks: baris.teks,
    bloom: baris.bloom,
    durasiDetik: baris.durasi_detik,
    opsi: baris.tipe === 'isian' ? [] : opsiMap.get(baris.id) || [],
  };
  if (!denganInfoKuis) return dasar;
  return {
    ...dasar,
    kuisId: baris.kuis_id,
    kuisJudul: baris.kuis_judul,
    mapel: baris.mapel,
    bab: baris.bab,
    kesulitan: baris.kesulitan,
  };
}

// Untuk siswa: TANPA kunci dan pembahasan. Soal isian tidak mengirim opsi,
// karena opsi soal isian berisi jawaban yang benar.
export async function daftarUntukSiswa(kuisId, batas = null) {
  let sql = 'SELECT id, tipe, teks, bloom, durasi_detik FROM soal WHERE kuis_id = ? ORDER BY id';
  const params = [kuisId];
  if (batas !== null) {
    sql += ' LIMIT ?';
    params.push(batas);
  }
  const [baris] = await pool.query(sql, params);
  const opsi = await ambilOpsi(baris.map((b) => b.id), false);
  return baris.map((b) => soalSiswaKeJson(b, opsi));
}

// Semua soal di Bank Soal milik guru siswa: TANPA kunci dan pembahasan.
export async function daftarBankSoalUntukSiswa(guruId, { denganInfoKuis = false } = {}) {
  const [baris] = await pool.query(
    `SELECT s.id, s.kuis_id, s.tipe, s.teks, s.bloom, s.kesulitan, s.durasi_detik,
            k.judul AS kuis_judul, k.mapel, k.bab
       FROM soal s
       JOIN kuis k ON k.id = s.kuis_id
      WHERE k.guru_id = ? AND k.diarsipkan = FALSE
      ORDER BY s.id`,
    [guruId]
  );
  const opsi = await ambilOpsi(baris.map((b) => b.id), false);
  return baris.map((b) => soalSiswaKeJson(b, opsi, denganInfoKuis));
}

export async function cariById(id) {
  const [baris] = await pool.query(
    'SELECT s.*, k.guru_id FROM soal s JOIN kuis k ON k.id = s.kuis_id WHERE s.id = ?',
    [id]
  );
  if (baris.length === 0) return null;
  const opsi = await ambilOpsi([id], true);
  return { ...soalKeJson(baris[0]), guruId: baris[0].guru_id, opsi: opsi.get(id) || [] };
}

async function simpanOpsi(koneksi, soalId, daftarOpsi) {
  const nilai = daftarOpsi.map((o) => [soalId, o.huruf, o.teks, o.kunci]);
  await koneksi.query('INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES ?', [nilai]);
}

// Soal dan opsinya disimpan dalam satu transaksi: semua tersimpan atau tidak sama sekali.
export async function buat(kuisId, data) {
  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();
    const [hasil] = await koneksi.query(
      `INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [kuisId, data.tipe, data.teks, data.bloom, data.kesulitan, data.durasiDetik, data.pembahasan]
    );
    await simpanOpsi(koneksi, hasil.insertId, data.opsi);
    await koneksi.commit();
    return hasil.insertId;
  } catch (err) {
    await koneksi.rollback();
    throw err;
  } finally {
    koneksi.release();
  }
}

// Ubah soal lalu ganti semua opsinya.
export async function ubah(id, guruId, kuisId, data) {
  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();
    await koneksi.query(
      `UPDATE soal s JOIN kuis k ON k.id = s.kuis_id
          SET s.kuis_id = ?, s.tipe = ?, s.teks = ?, s.bloom = ?, s.kesulitan = ?,
              s.durasi_detik = ?, s.pembahasan = ?
        WHERE s.id = ? AND k.guru_id = ?`,
      [kuisId, data.tipe, data.teks, data.bloom, data.kesulitan, data.durasiDetik, data.pembahasan, id, guruId]
    );
    await koneksi.query('DELETE FROM opsi WHERE soal_id = ?', [id]);
    await simpanOpsi(koneksi, id, data.opsi);
    await koneksi.commit();
  } catch (err) {
    await koneksi.rollback();
    throw err;
  } finally {
    koneksi.release();
  }
}

export async function hapus(id, guruId) {
  await pool.query(
    'DELETE s FROM soal s JOIN kuis k ON k.id = s.kuis_id WHERE s.id = ? AND k.guru_id = ?',
    [id, guruId]
  );
}
