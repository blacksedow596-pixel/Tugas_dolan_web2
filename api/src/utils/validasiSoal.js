import { teks, teksOpsional } from './validasi.js';

export const TIPE_SOAL = ['pilihan_ganda', 'benar_salah', 'isian'];
export const LEVEL_BLOOM = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
export const KESULITAN = ['mudah', 'sedang', 'sulit'];
const HURUF = ['A', 'B', 'C', 'D'];

// Periksa body soal. Hasil: { pesan } bila tidak valid, atau { nilai } yang sudah dirapikan.
// Huruf opsi diberikan otomatis sesuai urutan (A, B, C, D).
export function validasiSoal(body) {
  if (!TIPE_SOAL.includes(body.tipe)) {
    return { pesan: 'Tipe soal harus pilihan_ganda, benar_salah, atau isian' };
  }
  const teksSoal = teks(body.teks);
  if (!teksSoal) {
    return { pesan: 'Teks soal wajib diisi' };
  }
  if (!LEVEL_BLOOM.includes(body.bloom)) {
    return { pesan: 'Level Bloom harus salah satu dari C1–C6' };
  }
  const kesulitan = body.kesulitan ?? 'sedang';
  if (!KESULITAN.includes(kesulitan)) {
    return { pesan: 'Kesulitan harus mudah, sedang, atau sulit' };
  }
  const durasiDetik = Number(body.durasiDetik ?? 30);
  if (!Number.isInteger(durasiDetik) || durasiDetik < 5 || durasiDetik > 300) {
    return { pesan: 'Durasi harus bilangan bulat antara 5 dan 300 detik' };
  }
  if (!Array.isArray(body.opsi)) {
    return { pesan: 'Opsi jawaban wajib dikirim sebagai array' };
  }

  const opsi = body.opsi.map((o, i) => ({
    huruf: HURUF[i],
    teks: teks(o?.teks),
    kunci: o?.kunci === true,
  }));

  if (body.tipe === 'pilihan_ganda' && opsi.length !== 4) {
    return { pesan: 'Soal pilihan ganda harus punya tepat 4 opsi (A–D)' };
  }
  if (body.tipe === 'benar_salah' && opsi.length !== 2) {
    return { pesan: 'Soal benar/salah harus punya tepat 2 opsi' };
  }
  if (body.tipe === 'isian' && (opsi.length < 1 || opsi.length > 4)) {
    return { pesan: 'Soal isian butuh 1–4 jawaban yang diterima' };
  }
  if (opsi.some((o) => o.teks === '')) {
    return { pesan: 'Semua opsi jawaban wajib diisi' };
  }
  if (opsi.some((o) => o.teks.length > 255)) {
    return { pesan: 'Teks opsi maksimal 255 karakter' };
  }

  if (body.tipe === 'isian') {
    // Pada soal isian setiap opsi adalah jawaban yang diterima.
    opsi.forEach((o) => { o.kunci = true; });
  } else if (opsi.filter((o) => o.kunci).length !== 1) {
    return { pesan: 'Harus ada tepat satu kunci jawaban' };
  }

  return {
    nilai: {
      tipe: body.tipe,
      teks: teksSoal,
      bloom: body.bloom,
      kesulitan,
      durasiDetik,
      pembahasan: teksOpsional(body.pembahasan),
      opsi,
    },
  };
}
