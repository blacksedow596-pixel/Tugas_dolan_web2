import { pool } from '../config/db.js';

// password_hash tidak pernah ikut dalam objek yang dikembalikan ke klien.
function keJson(baris) {
  return {
    id: baris.id,
    nama: baris.nama,
    email: baris.email,
    mapel: baris.mapel,
    sekolah: baris.sekolah,
  };
}

// Dipakai saat login: mengembalikan guru beserta hash kata sandinya.
export async function cariUntukLogin(email) {
  const [baris] = await pool.query(
    'SELECT id, nama, email, mapel, sekolah, password_hash FROM guru WHERE email = ?',
    [email]
  );
  if (baris.length === 0) return null;
  return { guru: keJson(baris[0]), passwordHash: baris[0].password_hash };
}

export async function cariById(id) {
  const [baris] = await pool.query(
    'SELECT id, nama, email, mapel, sekolah FROM guru WHERE id = ?',
    [id]
  );
  return baris.length ? keJson(baris[0]) : null;
}

export async function emailDipakaiGuruLain(email, id) {
  const [baris] = await pool.query('SELECT id FROM guru WHERE email = ? AND id <> ?', [email, id]);
  return baris.length > 0;
}

export async function ubahProfil(id, { nama, email, mapel, sekolah }) {
  await pool.query(
    'UPDATE guru SET nama = ?, email = ?, mapel = ?, sekolah = ? WHERE id = ?',
    [nama, email, mapel, sekolah, id]
  );
}

export async function ambilHash(id) {
  const [baris] = await pool.query('SELECT password_hash FROM guru WHERE id = ?', [id]);
  return baris.length ? baris[0].password_hash : null;
}

export async function ubahHash(id, hash) {
  await pool.query('UPDATE guru SET password_hash = ? WHERE id = ?', [hash, id]);
}
