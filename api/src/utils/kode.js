import { randomInt } from 'node:crypto';
import { pool } from '../config/db.js';

// Tanpa huruf/angka yang mudah tertukar (O/0, I/1).
const KARAKTER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Kode room sesi: 6 digit angka, unik di tabel sesi.
export async function buatKodeRoom() {
  for (let percobaan = 0; percobaan < 20; percobaan++) {
    const kode = String(randomInt(100000, 1000000));
    const [baris] = await pool.query('SELECT id FROM sesi WHERE kode_room = ?', [kode]);
    if (baris.length === 0) return kode;
  }
  throw new Error('Gagal membuat kode room unik');
}

// Kode gabung kelas: format KLS-XXX, unik di tabel kelas.
export async function buatKodeGabung() {
  for (let percobaan = 0; percobaan < 20; percobaan++) {
    let akhiran = '';
    for (let i = 0; i < 3; i++) akhiran += KARAKTER[randomInt(KARAKTER.length)];
    const kode = `KLS-${akhiran}`;
    const [baris] = await pool.query('SELECT id FROM kelas WHERE kode_gabung = ?', [kode]);
    if (baris.length === 0) return kode;
  }
  throw new Error('Gagal membuat kode gabung unik');
}
