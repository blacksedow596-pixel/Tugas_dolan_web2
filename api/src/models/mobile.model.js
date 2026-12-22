import { pool } from '../config/db.js';

export const BANK_SOAL_PAKET_ID = 1000000;
export const BANK_SOAL_PAKET_KODE = 'bank-soal';
export const BANK_SOAL_PAKET_JUDUL = 'Semua Soal · Bank Soal';

function siswaKeJson(baris) {
  return {
    id: baris.id,
    nama: baris.nama,
    nis: baris.nis,
    kelasId: baris.kelas_id,
    kelas: baris.kelas_nama,
    tim: baris.tim_default,
  };
}

const SISWA_DENGAN_KELAS = `SELECT sw.*, kl.nama AS kelas_nama, kl.guru_id
  FROM siswa sw JOIN kelas kl ON kl.id = sw.kelas_id`;

export async function cariUntukMasuk(kodeKelas, nis) {
  const [baris] = await pool.query(
    `${SISWA_DENGAN_KELAS} WHERE kl.kode_gabung = ? AND sw.nis = ?`,
    [kodeKelas, nis]
  );
  return baris.length ? siswaKeJson(baris[0]) : null;
}

export async function catatLogin(siswaId) {
  await pool.query('UPDATE siswa SET login_terakhir = NOW() WHERE id = ?', [siswaId]);
}

// Mengembalikan siswa + guruId pemilik kelasnya (untuk menentukan kuis yang boleh diakses).
export async function cariSiswa(siswaId) {
  const [baris] = await pool.query(`${SISWA_DENGAN_KELAS} WHERE sw.id = ?`, [siswaId]);
  if (baris.length === 0) return null;
  return { ...siswaKeJson(baris[0]), guruId: baris[0].guru_id };
}

// ---------- Beranda ----------

export async function sesiBerlangsung(kelasId) {
  const [baris] = await pool.query(
    `SELECT s.id, s.nama, s.template, s.mode, s.kode_room, s.mulai_at, k.judul AS kuis_judul
       FROM sesi s JOIN kuis k ON k.id = s.kuis_id
      WHERE s.kelas_id = ? AND s.status = 'berlangsung' AND s.diarsipkan = FALSE
      ORDER BY s.mulai_at DESC`,
    [kelasId]
  );
  return baris.map((b) => ({
    id: b.id,
    nama: b.nama,
    template: b.template,
    mode: b.mode,
    kodeRoom: b.kode_room,
    mulaiAt: b.mulai_at,
    kuisJudul: b.kuis_judul,
  }));
}

export async function sesiTersedia(kelasId) {
  const [baris] = await pool.query(
    `SELECT s.id, s.nama, s.template, s.mode, s.status, s.kode_room, s.jumlah_soal,
            s.mulai_at, s.jadwal, k.judul AS kuis_judul
       FROM sesi s JOIN kuis k ON k.id = s.kuis_id
      WHERE s.kelas_id = ? AND s.status IN ('berlangsung', 'terjadwal') AND s.diarsipkan = FALSE
      ORDER BY FIELD(s.status, 'berlangsung', 'terjadwal'), s.mulai_at DESC,
               s.jadwal IS NULL, s.jadwal, s.id DESC`,
    [kelasId]
  );
  return baris.map((b) => ({
    id: b.id,
    nama: b.nama,
    template: b.template,
    mode: b.mode,
    status: b.status,
    kodeRoom: b.kode_room,
    jumlahSoal: b.jumlah_soal,
    mulaiAt: b.mulai_at,
    jadwal: b.jadwal,
    kuisJudul: b.kuis_judul,
  }));
}

export async function statistik(siswaId) {
  const [jawaban] = await pool.query(
    'SELECT COUNT(*) AS jumlah, COALESCE(SUM(benar), 0) AS benar FROM jawaban WHERE siswa_id = ?',
    [siswaId]
  );
  const [latihan] = await pool.query(
    'SELECT COUNT(*) AS jumlah FROM latihan WHERE siswa_id = ? AND selesai_at IS NOT NULL',
    [siswaId]
  );
  const [sesi] = await pool.query(
    'SELECT COUNT(*) AS jumlah, COALESCE(SUM(poin), 0) AS poin FROM peserta_sesi WHERE siswa_id = ?',
    [siswaId]
  );
  const jumlah = Number(jawaban[0].jumlah);
  const benar = Number(jawaban[0].benar);
  return {
    jumlahJawaban: jumlah,
    akurasi: jumlah === 0 ? 0 : Math.round((benar / jumlah) * 100),
    latihanSelesai: Number(latihan[0].jumlah),
    sesiDiikuti: Number(sesi[0].jumlah),
    poinSesi: Number(sesi[0].poin),
  };
}

export async function latihanTerakhir(siswaId, batas = 3) {
  const [baris] = await pool.query(
    `SELECT l.id, l.kuis_id, l.paket_id, COALESCE(k.judul, l.paket_judul) AS judul, l.skor, l.mulai_at, l.selesai_at
       FROM latihan l LEFT JOIN kuis k ON k.id = l.kuis_id
      WHERE l.siswa_id = ?
      ORDER BY l.mulai_at DESC, l.id DESC
      LIMIT ?`,
    [siswaId, batas]
  );
  return baris.map((b) => ({
    percobaanId: b.id,
    kuisId: b.kuis_id ?? (b.paket_id === BANK_SOAL_PAKET_KODE ? BANK_SOAL_PAKET_ID : null),
    kuisJudul: b.judul,
    skor: b.skor,
    mulaiAt: b.mulai_at,
    selesaiAt: b.selesai_at,
  }));
}

// ---------- Sesi ----------

export async function cariSesiByKode(kodeRoom) {
  const [baris] = await pool.query(
    `SELECT s.id, s.nama, s.kuis_id, s.kelas_id, s.template, s.mode, s.status, s.kode_room, s.jumlah_soal,
            s.durasi_detik, k.judul AS kuis_judul
       FROM sesi s JOIN kuis k ON k.id = s.kuis_id
      WHERE s.kode_room = ? AND s.diarsipkan = FALSE`,
    [kodeRoom]
  );
  if (baris.length === 0) return null;
  const b = baris[0];
  return {
    id: b.id,
    nama: b.nama,
    kuisId: b.kuis_id,
    kelasId: b.kelas_id,
    template: b.template,
    mode: b.mode,
    status: b.status,
    kodeRoom: b.kode_room,
    jumlahSoal: b.jumlah_soal,
    durasiDetik: b.durasi_detik === null || b.durasi_detik === undefined ? null : Number(b.durasi_detik),
    kuisJudul: b.kuis_judul,
  };
}

export async function cariSesiById(id) {
  const [baris] = await pool.query(
    `SELECT s.id, s.nama, s.kuis_id, s.kelas_id, s.template, s.mode, s.status, s.kode_room, s.jumlah_soal,
            s.durasi_detik, k.judul AS kuis_judul
       FROM sesi s JOIN kuis k ON k.id = s.kuis_id
      WHERE s.id = ? AND s.diarsipkan = FALSE`,
    [id]
  );
  if (baris.length === 0) return null;
  const b = baris[0];
  return {
    id: b.id,
    nama: b.nama,
    kuisId: b.kuis_id,
    kelasId: b.kelas_id,
    template: b.template,
    mode: b.mode,
    status: b.status,
    kodeRoom: b.kode_room,
    jumlahSoal: b.jumlah_soal,
    durasiDetik: b.durasi_detik === null || b.durasi_detik === undefined ? null : Number(b.durasi_detik),
    kuisJudul: b.kuis_judul,
  };
}

// Bergabung dua kali tidak membuat baris ganda (UNIQUE sesi_id + siswa_id).
export async function gabungSesi(sesiId, siswaId, tim) {
  await pool.query(
    `INSERT INTO peserta_sesi (sesi_id, siswa_id, tim) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE sesi_id = sesi_id`,
    [sesiId, siswaId, tim]
  );
  const [baris] = await pool.query(
    'SELECT tim, poin FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ?',
    [sesiId, siswaId]
  );
  return { tim: baris[0].tim, poin: baris[0].poin };
}

export async function terdaftarDiSesi(sesiId, siswaId) {
  const [baris] = await pool.query(
    'SELECT id FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ?',
    [sesiId, siswaId]
  );
  return baris.length > 0;
}

// ---------- Latihan ----------

// Semua kuis/paket Bank Soal milik guru kelas siswa yang memiliki minimal 1 soal
// (termasuk draf maupun lintas kelas sasaran) + 1 paket gabungan seluruh Bank Soal.
export async function daftarKuisLatihan(siswa) {
  const [baris] = await pool.query(
    `SELECT k.id, k.judul, k.mapel, k.bab, k.kelas_sasaran, COUNT(s.id) AS jumlah_soal,
            (SELECT l.skor FROM latihan l
              WHERE l.kuis_id = k.id AND l.siswa_id = ? AND l.selesai_at IS NOT NULL
              ORDER BY l.selesai_at DESC, l.id DESC LIMIT 1) AS skor_terakhir
       FROM kuis k JOIN soal s ON s.kuis_id = k.id
      WHERE k.guru_id = ? AND k.diarsipkan = FALSE
      GROUP BY k.id
      ORDER BY k.created_at DESC, k.id DESC`,
    [siswa.id, siswa.guruId]
  );

  const daftar = baris.map((b) => ({
    id: b.id,
    judul: b.judul,
    mapel: b.mapel,
    bab: b.bab,
    kelasSasaran: b.kelas_sasaran,
    jumlahSoal: Number(b.jumlah_soal),
    skorTerakhir: b.skor_terakhir,
  }));

  const totalSoal = daftar.reduce((total, item) => total + item.jumlahSoal, 0);
  if (totalSoal > 0) {
    const [terakhirBank] = await pool.query(
      `SELECT l.skor FROM latihan l
        WHERE l.siswa_id = ? AND l.paket_id = ? AND l.selesai_at IS NOT NULL
        ORDER BY l.selesai_at DESC, l.id DESC LIMIT 1`,
      [siswa.id, BANK_SOAL_PAKET_KODE]
    );
    daftar.push({
      id: BANK_SOAL_PAKET_ID,
      judul: BANK_SOAL_PAKET_JUDUL,
      mapel: 'Semua Mapel',
      bab: 'Bank Soal',
      kelasSasaran: null,
      jumlahSoal: totalSoal,
      skorTerakhir: terakhirBank.length ? terakhirBank[0].skor : null,
    });
  }

  return daftar;
}

export async function kuisBolehDiakses(kuisId, siswa) {
  const [baris] = await pool.query(
    'SELECT k.id, k.judul FROM kuis k WHERE k.id = ? AND k.guru_id = ?',
    [kuisId, siswa.guruId]
  );
  return baris.length ? baris[0] : null;
}

export async function buatLatihan(siswaId, kuisId, paket = null) {
  const [hasil] = await pool.query(
    'INSERT INTO latihan (siswa_id, kuis_id, paket_id, paket_judul) VALUES (?, ?, ?, ?)',
    [siswaId, kuisId, paket?.id ?? null, paket?.judul ?? null]
  );
  return hasil.insertId;
}

export async function cariLatihan(id) {
  const [baris] = await pool.query(
    `SELECT l.*, COALESCE(k.judul, l.paket_judul) AS kuis_judul
       FROM latihan l LEFT JOIN kuis k ON k.id = l.kuis_id
      WHERE l.id = ?`,
    [id]
  );
  if (baris.length === 0) return null;
  const b = baris[0];
  return {
    id: b.id,
    siswaId: b.siswa_id,
    kuisId: b.kuis_id ?? (b.paket_id === BANK_SOAL_PAKET_KODE ? BANK_SOAL_PAKET_ID : null),
    paketId: b.paket_id ?? null,
    kuisJudul: b.kuis_judul,
    skor: b.skor,
    mulaiAt: b.mulai_at,
    selesaiAt: b.selesai_at,
  };
}

// Soal + semua opsi (dengan kunci) untuk MEMERIKSA jawaban di server. Tidak dikirim ke klien.
async function ambilDetailSoalUntukDiperiksa(sql, params) {
  const [soal] = await pool.query(sql, params);
  if (soal.length === 0) return null;
  const [opsi] = await pool.query(
    'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf',
    [soal[0].id]
  );
  return {
    id: soal[0].id,
    tipe: soal[0].tipe,
    durasiDetik: soal[0].durasi_detik,
    pembahasan: soal[0].pembahasan,
    opsi: opsi.map((o) => ({ id: o.id, huruf: o.huruf, teks: o.teks, kunci: Boolean(o.is_kunci) })),
  };
}

export async function soalUntukDiperiksa(soalId, kuisId) {
  return ambilDetailSoalUntukDiperiksa(
    'SELECT id, tipe, durasi_detik, pembahasan FROM soal WHERE id = ? AND kuis_id = ?',
    [soalId, kuisId]
  );
}

export async function soalUntukDiperiksaBankSoal(soalId, guruId) {
  return ambilDetailSoalUntukDiperiksa(
    `SELECT s.id, s.tipe, s.durasi_detik, s.pembahasan
       FROM soal s JOIN kuis k ON k.id = s.kuis_id
      WHERE s.id = ? AND k.guru_id = ?`,
    [soalId, guruId]
  );
}

export async function sudahDijawab(latihanId, soalId) {
  const [baris] = await pool.query(
    'SELECT id FROM jawaban WHERE latihan_id = ? AND soal_id = ?',
    [latihanId, soalId]
  );
  return baris.length > 0;
}

// Jawaban latihan: sesi_id selalu NULL (jawaban berasal dari sesi ATAU latihan).
export async function simpanJawabanLatihan({ siswaId, soalId, opsiId, latihanId, isian, benar, waktuMs, yakin }) {
  await pool.query(
    `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
     VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?)`,
    [siswaId, soalId, opsiId, latihanId, isian, benar, waktuMs, yakin]
  );
}

// Semua jawaban satu percobaan beserta data soal yang dibutuhkan untuk menghitung skor.
export async function jawabanLatihan(latihanId) {
  const [baris] = await pool.query(
    `SELECT j.soal_id, j.benar, j.waktu_ms, s.bloom, s.durasi_detik
       FROM jawaban j JOIN soal s ON s.id = j.soal_id
      WHERE j.latihan_id = ?`,
    [latihanId]
  );
  return baris.map((b) => ({
    soalId: b.soal_id,
    benar: Boolean(b.benar),
    waktuMs: b.waktu_ms,
    bloom: b.bloom,
    durasiDetik: b.durasi_detik,
  }));
}

export async function idSoalKuis(kuisId, batas = null) {
  let sql = 'SELECT id, bloom FROM soal WHERE kuis_id = ? ORDER BY id';
  const params = [kuisId];
  if (batas !== null) {
    sql += ' LIMIT ?';
    params.push(batas);
  }
  const [baris] = await pool.query(sql, params);
  return baris.map((b) => ({ id: b.id, bloom: b.bloom }));
}

export async function idSoalBankSoal(guruId) {
  const [baris] = await pool.query(
    `SELECT s.id, s.bloom
       FROM soal s JOIN kuis k ON k.id = s.kuis_id
      WHERE k.guru_id = ?
      ORDER BY s.id`,
    [guruId]
  );
  return baris.map((b) => ({ id: b.id, bloom: b.bloom }));
}

export async function simpanJawabanSesi({
  siswaId,
  soalId,
  opsiId,
  sesiId,
  isian,
  benar,
  waktuMs,
  yakin,
  poin,
}) {
  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();
    const [peserta] = await koneksi.query(
      'SELECT id FROM peserta_sesi WHERE sesi_id = ? AND siswa_id = ? FOR UPDATE',
      [sesiId, siswaId]
    );
    if (peserta.length === 0) {
      await koneksi.rollback();
      return false;
    }

    const [jawaban] = await koneksi.query(
      'SELECT id FROM jawaban WHERE sesi_id = ? AND siswa_id = ? AND soal_id = ?',
      [sesiId, siswaId, soalId]
    );
    if (jawaban.length > 0) {
      await koneksi.rollback();
      return false;
    }

    await koneksi.query(
      `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, latihan_id, isian, benar, waktu_ms, yakin)
       VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
      [siswaId, soalId, opsiId, sesiId, isian, benar, waktuMs, yakin]
    );
    await koneksi.query(
      'UPDATE peserta_sesi SET poin = poin + ? WHERE sesi_id = ? AND siswa_id = ?',
      [poin, sesiId, siswaId]
    );
    await koneksi.commit();
    return true;
  } catch (error) {
    await koneksi.rollback();
    throw error;
  } finally {
    koneksi.release();
  }
}

export async function selesaikanLatihan(latihanId, skor) {
  await pool.query(
    'UPDATE latihan SET skor = ?, selesai_at = COALESCE(selesai_at, NOW()) WHERE id = ?',
    [skor, latihanId]
  );
}

// ---------- Peringkat ----------

// Semua jawaban siswa satu kelas dalam N hari terakhir. Poin dihitung di controller
// dengan rumus yang sama seperti saat menjawab (utils/poin.js).
export async function jawabanKelasSejak(kelasId, hari) {
  const [baris] = await pool.query(
    `SELECT j.siswa_id, j.benar, j.waktu_ms, COALESCE(s.durasi_detik, so.durasi_detik) AS durasi_detik
       FROM jawaban j
       JOIN siswa sw ON sw.id = j.siswa_id
       JOIN soal so ON so.id = j.soal_id
       LEFT JOIN sesi s ON s.id = j.sesi_id
      WHERE sw.kelas_id = ? AND j.created_at >= NOW() - INTERVAL ? DAY`,
    [kelasId, hari]
  );
  return baris.map((b) => ({
    siswaId: b.siswa_id,
    benar: Boolean(b.benar),
    waktuMs: b.waktu_ms,
    durasiDetik: b.durasi_detik,
  }));
}

export async function siswaSekelas(kelasId) {
  const [baris] = await pool.query(
    'SELECT id, nama, tim_default FROM siswa WHERE kelas_id = ? ORDER BY nama',
    [kelasId]
  );
  return baris.map((b) => ({ id: b.id, nama: b.nama, tim: b.tim_default }));
}
