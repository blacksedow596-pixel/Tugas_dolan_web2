import { pool } from '../config/db.js';

function keJson(baris) {
  if (!baris) {
    return { soalId: null, mulaiMs: null, jawabanDitampilkan: false };
  }
  return {
    soalId: Number(baris.soal_id),
    mulaiMs: Number(baris.mulai_ms),
    jawabanDitampilkan: Boolean(baris.jawaban_ditampilkan),
  };
}

export async function cari(sesiId) {
  const [baris] = await pool.query(
    'SELECT soal_id, mulai_ms, jawaban_ditampilkan FROM sesi_progres WHERE sesi_id = ?',
    [sesiId]
  );
  return keJson(baris[0]);
}

export async function ubah(sesiId, soalId, jawabanDitampilkan) {
  await pool.query(
    `INSERT INTO sesi_progres (sesi_id, soal_id, mulai_ms, jawaban_ditampilkan)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       mulai_ms = IF(soal_id = VALUES(soal_id), mulai_ms, VALUES(mulai_ms)),
       jawaban_ditampilkan = IF(soal_id = VALUES(soal_id), VALUES(jawaban_ditampilkan), FALSE),
       soal_id = VALUES(soal_id)`,
    [sesiId, soalId, Date.now(), jawabanDitampilkan]
  );
  return cari(sesiId);
}
