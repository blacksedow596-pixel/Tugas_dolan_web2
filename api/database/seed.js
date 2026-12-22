// Isi ulang data contoh DOLAN. Jalankan: npm run seed
// Semua data lama di tabel DIHAPUS lalu diisi ulang. Skema dibuat otomatis bila belum ada.
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/db.js';
import { hitungPoin } from '../src/utils/poin.js';
import { pastikanSkema } from './init.js';

const TABEL = [
  'jawaban', 'latihan', 'petak_sawah', 'peserta_sesi', 'sesi_progres', 'sesi',
  'opsi', 'soal', 'kuis', 'siswa', 'kelas', 'smartboard', 'guru',
];

// Bilangan acak yang selalu sama setiap seed dijalankan, agar data contoh bisa diprediksi.
let benih = 42;
function acak() {
  benih = (benih * 1103515245 + 12345) % 2147483648;
  return benih / 2147483648;
}

const NAMA_SISWA = [
  ['Rara Anggraini', 'Bima Saputra', 'Citra Lestari', 'Dimas Pratama',
    'Eka Wulandari', 'Fajar Nugroho', 'Gita Permata', 'Hendra Wijaya'],
  ['Indah Puspita', 'Joko Susilo', 'Kartika Sari', 'Lukman Hakim',
    'Maya Safitri', 'Nanda Kurniawan', 'Okta Ramadhani', 'Putri Ayu'],
];

// [tipe, teks, bloom, kesulitan, durasi, pembahasan, [[teks opsi, kunci?], ...]]
const KUIS = [
  {
    judul: 'Bab 3 · Barisan dan deret', mapel: 'Matematika', bab: 'Bab 3', kelasSasaran: 'XI', status: 'siap',
    soal: [
      ['pilihan_ganda', 'Suku ke-7 dari barisan 3, 7, 11, … adalah?', 'C3', 'sedang', 30,
        'U7 = 3 + 6 × 4 = 27', [['23', false], ['27', true], ['31', false], ['28', false]]],
      ['pilihan_ganda', 'Beda dari barisan aritmetika 5, 9, 13, 17, … adalah?', 'C1', 'mudah', 20,
        'b = 9 − 5 = 4', [['3', false], ['4', true], ['5', false], ['9', false]]],
      ['benar_salah', 'Barisan 2, 6, 18, 54, … adalah barisan geometri dengan rasio 3.', 'C2', 'mudah', 20,
        '6/2 = 18/6 = 54/18 = 3, jadi rasionya 3.', [['Benar', true], ['Salah', false]]],
      ['pilihan_ganda', 'Jumlah 10 suku pertama deret 2 + 5 + 8 + … adalah?', 'C3', 'sedang', 45,
        'S10 = 10/2 × (2·2 + 9·3) = 5 × 31 = 155', [['145', false], ['150', false], ['155', true], ['165', false]]],
      ['pilihan_ganda', 'Tabungan Sari bertambah Rp5.000 setiap minggu mulai dari Rp20.000. Pada minggu ke berapa tabungannya pertama kali melebihi Rp100.000?', 'C4', 'sulit', 60,
        'Un = 20.000 + (n−1) × 5.000 > 100.000 → n − 1 > 16 → n = 18', [['16', false], ['17', false], ['18', true], ['20', false]]],
      ['pilihan_ganda', 'Seorang siswa menyimpulkan bahwa 1, 4, 9, 16, … adalah barisan aritmetika. Penilaian yang tepat adalah…', 'C5', 'sulit', 60,
        'Selisihnya 3, 5, 7 (tidak tetap), jadi bukan barisan aritmetika; ini barisan bilangan kuadrat.',
        [['Benar, karena selalu bertambah', false], ['Salah, karena selisih antarsuku tidak tetap', true],
          ['Benar, karena bedanya 3', false], ['Salah, karena ini barisan geometri', false]]],
    ],
  },
  {
    judul: 'Bab 2 · Fungsi', mapel: 'Matematika', bab: 'Bab 2', kelasSasaran: 'X', status: 'siap',
    soal: [
      ['pilihan_ganda', 'Jika f(x) = 2x + 3, maka f(4) = …', 'C3', 'mudah', 30,
        'f(4) = 2·4 + 3 = 11', [['8', false], ['10', false], ['11', true], ['14', false]]],
      ['benar_salah', 'Setiap fungsi adalah relasi, tetapi tidak setiap relasi adalah fungsi.', 'C2', 'mudah', 20,
        'Fungsi adalah relasi khusus: setiap anggota domain punya tepat satu pasangan.', [['Benar', true], ['Salah', false]]],
      ['pilihan_ganda', 'Domain alami dari f(x) = 1/(x − 2) adalah…', 'C4', 'sedang', 45,
        'Penyebut tidak boleh nol, jadi x ≠ 2.',
        [['x > 2', false], ['x ≠ 2', true], ['x ≠ 0', false], ['Semua bilangan real', false]]],
      ['isian', 'Jika f(x) = x² − 1, berapakah f(3)?', 'C3', 'mudah', 30,
        'f(3) = 9 − 1 = 8', [['8', true]]],
    ],
  },
  {
    judul: 'Bab 1 · Eksponen', mapel: 'Matematika', bab: 'Bab 1', kelasSasaran: 'X', status: 'draf',
    soal: [
      ['pilihan_ganda', 'Hasil dari 2³ × 2⁴ adalah…', 'C1', 'mudah', 20,
        'a^m × a^n = a^(m+n) = 2⁷ = 128', [['2⁷', true], ['2¹²', false], ['4⁷', false], ['4¹²', false]]],
      ['pilihan_ganda', 'Bentuk sederhana dari (3x²)³ adalah…', 'C3', 'sedang', 30,
        '(3x²)³ = 27x⁶', [['9x⁶', false], ['27x⁵', false], ['27x⁶', true], ['9x⁵', false]]],
    ],
  },
];

// Format DATETIME MySQL untuk "n hari dari sekarang" (negatif = lalu) pada jam tertentu.
function hariDariSekarang(n, jam = '07:30:00') {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${jam}`;
}

async function kosongkanTabel() {
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const tabel of TABEL) await pool.query(`TRUNCATE TABLE ${tabel}`);
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');
}

async function buatGuru(nama, email, kataSandi, mapel) {
  const hash = await bcrypt.hash(kataSandi, 10);
  const [hasil] = await pool.query(
    'INSERT INTO guru (nama, email, password_hash, mapel, sekolah) VALUES (?, ?, ?, ?, ?)',
    [nama, email, hash, mapel, 'SMA Nusantara']
  );
  return hasil.insertId;
}

async function buatKelas(guruId, nama, kode, nisAwal, daftarNama) {
  const [hasil] = await pool.query(
    'INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung) VALUES (?, ?, ?, ?)',
    [guruId, nama, '2026/2027', kode]
  );
  const siswa = [];
  for (let i = 0; i < daftarNama.length; i++) {
    const tim = ['A', 'B', 'C', 'D'][i % 4];
    const [s] = await pool.query(
      'INSERT INTO siswa (kelas_id, nama, nis, tim_default) VALUES (?, ?, ?, ?)',
      [hasil.insertId, daftarNama[i], String(nisAwal + i), tim]
    );
    siswa.push({ id: s.insertId, tim });
  }
  return { id: hasil.insertId, siswa };
}

async function buatKuis(guruId, kuis, hariLalu) {
  const [hasil] = await pool.query(
    `INSERT INTO kuis (guru_id, judul, mapel, bab, kelas_sasaran, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [guruId, kuis.judul, kuis.mapel, kuis.bab, kuis.kelasSasaran, kuis.status, hariDariSekarang(-hariLalu, '08:00:00')]
  );
  const soal = [];
  for (let i = 0; i < kuis.soal.length; i++) {
    const [tipe, teks, bloom, kesulitan, durasi, pembahasan, opsi] = kuis.soal[i];
    const [s] = await pool.query(
      `INSERT INTO soal (kuis_id, tipe, teks, bloom, kesulitan, durasi_detik, pembahasan, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [hasil.insertId, tipe, teks, bloom, kesulitan, durasi, pembahasan,
        hariDariSekarang(-hariLalu, `08:${String(10 + i).padStart(2, '0')}:00`)]
    );
    const opsiTersimpan = [];
    for (let j = 0; j < opsi.length; j++) {
      const [o] = await pool.query(
        'INSERT INTO opsi (soal_id, huruf, teks, is_kunci) VALUES (?, ?, ?, ?)',
        [s.insertId, 'ABCD'[j], opsi[j][0], opsi[j][1]]
      );
      opsiTersimpan.push({ id: o.insertId, kunci: opsi[j][1] });
    }
    soal.push({ id: s.insertId, tipe, bloom, durasi, opsi: opsiTersimpan, kunciTeks: opsi[0][0] });
  }
  return { id: hasil.insertId, soal };
}

async function buatSesi(guruId, data) {
  const [hasil] = await pool.query(
    `INSERT INTO sesi (guru_id, kuis_id, kelas_id, nama, template, mode, jumlah_soal, kode_room,
                       status, jadwal, mulai_at, selesai_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [guruId, data.kuisId, data.kelasId, data.nama, data.template, data.mode, data.jumlahSoal,
      data.kodeRoom, data.status, data.jadwal, data.mulaiAt ?? null, data.selesaiAt ?? null]
  );
  return hasil.insertId;
}

// Peluang menjawab benar: soal HOTS lebih sulit, dan tiap siswa punya kemampuan berbeda.
function jawabSoal(soal, kemampuan) {
  const kesulitanBloom = { C1: 0.15, C2: 0.2, C3: 0.3, C4: 0.45, C5: 0.55, C6: 0.6 };
  const benar = acak() < kemampuan - kesulitanBloom[soal.bloom] + 0.3;
  const waktuMs = Math.round(soal.durasi * 1000 * (0.2 + acak() * 0.7));
  const yakin = ['ragu', 'cukup', 'yakin'][Math.floor(acak() * 3)];
  // Soal isian tidak memakai opsi_id; jawabannya disimpan sebagai teks.
  if (soal.tipe === 'isian') {
    return { benar, opsiId: null, isian: benar ? soal.kunciTeks : '0', waktuMs, yakin };
  }
  const opsi = soal.opsi.find((o) => o.kunci === benar);
  return { benar, opsiId: opsi.id, isian: null, waktuMs, yakin };
}

async function isiJawabanSesi(sesiId, kelas, soalKuis, waktu) {
  for (let i = 0; i < kelas.siswa.length; i++) {
    const siswa = kelas.siswa[i];
    const kemampuan = 0.35 + (i % 8) * 0.08;
    let poin = 0;
    for (const soal of soalKuis) {
      const j = jawabSoal(soal, kemampuan);
      poin += hitungPoin(j.benar, j.waktuMs, soal.durasi);
      await pool.query(
        `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, isian, benar, waktu_ms, yakin, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [siswa.id, soal.id, j.opsiId, sesiId, j.isian, j.benar, j.waktuMs, j.yakin, waktu]
      );
    }
    await pool.query(
      'INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin) VALUES (?, ?, ?, ?)',
      [sesiId, siswa.id, siswa.tim, poin]
    );
  }
}

async function isiLatihan(siswaId, kuis, waktu) {
  const [hasil] = await pool.query(
    'INSERT INTO latihan (siswa_id, kuis_id, mulai_at) VALUES (?, ?, ?)',
    [siswaId, kuis.id, waktu]
  );
  let skor = 0;
  for (const soal of kuis.soal) {
    const j = jawabSoal(soal, 0.7);
    skor += hitungPoin(j.benar, j.waktuMs, soal.durasi);
    await pool.query(
      `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, latihan_id, isian, benar, waktu_ms, yakin, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [siswaId, soal.id, j.opsiId, hasil.insertId, j.isian, j.benar, j.waktuMs, j.yakin, waktu]
    );
  }
  await pool.query('UPDATE latihan SET skor = ?, selesai_at = ? WHERE id = ?', [skor, waktu, hasil.insertId]);
}

export async function seed() {
  benih = 42;
  console.log('Mengosongkan tabel…');
  await kosongkanTabel();

  const guruId = await buatGuru('Guru Demo', 'guru@dolan.test', 'password123', 'Matematika');
  // Guru kedua untuk menguji bahwa guru A tidak bisa membaca data guru B.
  const guru2Id = await buatGuru('Guru Kedua', 'guru2@dolan.test', 'password123', 'Fisika');

  await pool.query(
    'INSERT INTO smartboard (guru_id, nama, kode_pairing, terakhir_aktif) VALUES (?, ?, ?, ?)',
    [guruId, 'Smartboard Ruang XI IPA 2', 'SB-4821', hariDariSekarang(-1, '09:15:00')]
  );

  const xiIpa2 = await buatKelas(guruId, 'XI IPA 2', 'KLS-7Q2', 20261040, NAMA_SISWA[0]);
  const xIpa1 = await buatKelas(guruId, 'X IPA 1', 'KLS-4M8', 20261048, NAMA_SISWA[1]);
  await buatKelas(guru2Id, 'XII IPA 1', 'KLS-9Z3', 20261060, ['Siswa Guru Kedua']);

  const barisan = await buatKuis(guruId, KUIS[0], 10);
  const fungsi = await buatKuis(guruId, KUIS[1], 14);
  await buatKuis(guruId, KUIS[2], 2);
  await buatKuis(guru2Id, {
    judul: 'Bab 1 · Gerak lurus', mapel: 'Fisika', bab: 'Bab 1', kelasSasaran: 'XII', status: 'draf', soal: [],
  }, 5);

  await buatSesi(guruId, {
    nama: 'Pemanasan Bab 3', kuisId: barisan.id, kelasId: xiIpa2.id, template: 'speed_clash',
    mode: 'latihan', jumlahSoal: 6, kodeRoom: '482913', status: 'terjadwal', jadwal: hariDariSekarang(1),
  });
  const waktuSelesai = hariDariSekarang(-3, '08:00:00');
  const sesiSelesai = await buatSesi(guruId, {
    nama: 'Kuis harian Barisan', kuisId: barisan.id, kelasId: xiIpa2.id, template: 'speed_clash',
    mode: 'arena', jumlahSoal: 6, kodeRoom: '731406', status: 'selesai', jadwal: waktuSelesai,
    mulaiAt: waktuSelesai, selesaiAt: hariDariSekarang(-3, '08:25:00'),
  });
  const sesiDraf = await buatSesi(guruId, {
    nama: 'Rebut Sawah Fungsi', kuisId: fungsi.id, kelasId: xIpa1.id, template: 'rebut_sawah',
    mode: 'arena', jumlahSoal: 4, kodeRoom: '905217', status: 'terjadwal', jadwal: hariDariSekarang(1, '09:00:00'),
  });

  // Papan Rebut Sawah 5×5 (100/200/300 & lumbung 500) untuk sesi Rebut Sawah.
  const nilaiPetak = [100, 200, 100, 300, 100, 200, 500, 200, 100, 200, 100, 200, 500, 200, 100, 200, 100, 200, 500, 200, 100, 300, 100, 200, 100];
  const petak = nilaiPetak.map((nilai, i) => [sesiDraf, Math.floor(i / 5) + 1, (i % 5) + 1, nilai]);
  await pool.query('INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai) VALUES ?', [petak]);

  await isiJawabanSesi(sesiSelesai, xiIpa2, barisan.soal, hariDariSekarang(-3, '08:10:00'));
  await isiLatihan(xiIpa2.siswa[0].id, barisan, hariDariSekarang(-1, '19:30:00'));
  await isiLatihan(xIpa1.siswa[0].id, fungsi, hariDariSekarang(-2, '20:00:00'));

  console.log('Seed selesai.');
  console.log('  Guru  : guru@dolan.test / password123 (dan guru2@dolan.test / password123)');
  console.log('  Siswa : kode kelas KLS-7Q2, NIS 20261040 (Rara Anggraini)');
  console.log('  Sesi  : kode room 482913 (terjadwal), 731406 (selesai), 905217 (draf)');
}

const dijalankanLangsung = Boolean(process.argv[1])
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (dijalankanLangsung) {
  try {
    await pastikanSkema();
    await seed();
  } catch (err) {
    console.error('Seed gagal:', err.code || '', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
