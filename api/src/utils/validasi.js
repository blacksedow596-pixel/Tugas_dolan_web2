import { GalatHttp } from './GalatHttp.js';

// Ambil ID positif dari parameter URL, atau tolak dengan 400.
export function ambilId(nilai, nama = 'ID') {
  const id = Number(nilai);
  if (!Number.isInteger(id) || id <= 0) {
    throw new GalatHttp(400, `${nama} tidak valid`);
  }
  return id;
}

// Kembalikan string yang sudah di-trim, atau '' bila bukan string.
export function teks(nilai) {
  return typeof nilai === 'string' ? nilai.trim() : '';
}

// Teks opsional: string kosong diubah menjadi null.
export function teksOpsional(nilai) {
  const hasil = teks(nilai);
  return hasil === '' ? null : hasil;
}

// Ubah "2026-12-15T07:30" / "2026-12-15 07:30:00" menjadi format DATETIME MySQL.
// Mengembalikan null bila kosong, atau melempar 400 bila formatnya salah.
export function tanggalWaktu(nilai, nama = 'Jadwal') {
  if (nilai === undefined || nilai === null || nilai === '') return null;
  const cocok = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2})?$/.exec(String(nilai));
  if (!cocok) {
    throw new GalatHttp(400, `${nama} harus berformat YYYY-MM-DDTHH:MM`);
  }
  return `${cocok[1]} ${cocok[2]}${cocok[3] || ':00'}`;
}

// Tanggal saja (YYYY-MM-DD), untuk filter laporan.
export function tanggal(nilai, nama = 'Tanggal') {
  if (nilai === undefined || nilai === null || nilai === '') return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(nilai))) {
    throw new GalatHttp(400, `${nama} harus berformat YYYY-MM-DD`);
  }
  return String(nilai);
}
