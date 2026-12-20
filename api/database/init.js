// Memastikan database, skema tabel, migrasi, dan data contoh awal tersedia.
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { pool } from '../src/config/db.js';
import { seed } from './seed.js';

const FILE_SKEMA = new URL('./schema.sql', import.meta.url);
const FILE_MIGRASI_001 = new URL('./migrations/001_sesi_progres.sql', import.meta.url);
const FILE_MIGRASI_002 = new URL('./migrations/002_latihan_bank_soal.sql', import.meta.url);

function ambilNamaDb() {
  return process.env.DB_NAME || 'dolan';
}

function escapeId(nama) {
  return `\`${String(nama).replace(/`/g, '``')}\``;
}

function hapusPerintahPilihDb(sql) {
  return sql
    .split(/\r?\n/)
    .filter((baris) => !/^\s*(CREATE\s+DATABASE|USE)\b/i.test(baris))
    .join('\n');
}

async function tabelAda(conn, dbName, namaTabel) {
  const [baris] = await conn.query(
    `SELECT 1 FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? LIMIT 1`,
    [dbName, namaTabel]
  );
  return baris.length > 0;
}

async function kolomAda(conn, dbName, namaTabel, namaKolom) {
  const [baris] = await conn.query(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [dbName, namaTabel, namaKolom]
  );
  return baris.length > 0;
}

/**
 * Membuat database dan tabel dari schema.sql bila belum ada, serta menjalankan
 * migrasi yang belum terpasang tanpa menghapus data yang sudah ada.
 */
export async function pastikanSkema() {
  const dbName = ambilNamaDb();
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    multipleStatements: true,
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS ${escapeId(dbName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.query(`USE ${escapeId(dbName)}`);

    if (!(await tabelAda(conn, dbName, 'guru'))) {
      console.log(`Tabel belum ada di database "${dbName}", menjalankan schema.sql…`);
      const skema = hapusPerintahPilihDb(await readFile(FILE_SKEMA, 'utf8'));
      await conn.query(skema);
      return;
    }

    if (!(await tabelAda(conn, dbName, 'sesi_progres'))) {
      console.log('Menerapkan migrasi 001_sesi_progres.sql…');
      await conn.query(await readFile(FILE_MIGRASI_001, 'utf8'));
    }

    if (!(await kolomAda(conn, dbName, 'latihan', 'paket_id'))) {
      console.log('Menerapkan migrasi 002_latihan_bank_soal.sql…');
      await conn.query(await readFile(FILE_MIGRASI_002, 'utf8'));
    }

    // Kompatibilitas skema v1 lama -> v2
    const [tipeRows] = await conn.query(
      `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'soal' AND COLUMN_NAME = 'tipe'`,
      [dbName]
    );
    const tipeDef = String(tipeRows[0]?.COLUMN_TYPE || '');
    if (tipeDef.includes("'pg'") || tipeDef.includes("'bs'")) {
      console.log('Menyesuaikan enum soal.tipe ke format v2 (pilihan_ganda/benar_salah/isian)…');
      await conn.query(
        `ALTER TABLE soal MODIFY COLUMN tipe ENUM('pg','bs','pilihan_ganda','benar_salah','isian') NOT NULL DEFAULT 'pilihan_ganda'`
      );
      await conn.query(`UPDATE soal SET tipe = 'pilihan_ganda' WHERE tipe = 'pg'`);
      await conn.query(`UPDATE soal SET tipe = 'benar_salah' WHERE tipe = 'bs'`);
      await conn.query(
        `ALTER TABLE soal MODIFY COLUMN tipe ENUM('pilihan_ganda','benar_salah','isian') NOT NULL DEFAULT 'pilihan_ganda'`
      );
    }

    if (!(await kolomAda(conn, dbName, 'kuis', 'created_at'))) {
      await conn.query(`ALTER TABLE kuis ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP`);
    }
    if (!(await kolomAda(conn, dbName, 'soal', 'created_at'))) {
      await conn.query(`ALTER TABLE soal ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP`);
    }
    if (!(await kolomAda(conn, dbName, 'sesi', 'jumlah_soal'))) {
      await conn.query(`ALTER TABLE sesi ADD COLUMN jumlah_soal INT DEFAULT 10 AFTER mode`);
    }

    // Migrasi 003: kolom arsip dan pengaturan durasi per soal pada sesi
    if (!(await kolomAda(conn, dbName, 'kuis', 'diarsipkan'))) {
      console.log('Menambahkan kolom kuis.diarsipkan…');
      await conn.query(`ALTER TABLE kuis ADD COLUMN diarsipkan BOOLEAN NOT NULL DEFAULT FALSE AFTER status`);
    }
    if (!(await kolomAda(conn, dbName, 'sesi', 'durasi_detik'))) {
      console.log('Menambahkan kolom sesi.durasi_detik…');
      await conn.query(`ALTER TABLE sesi ADD COLUMN durasi_detik INT NULL DEFAULT NULL AFTER jumlah_soal`);
    }
    if (!(await kolomAda(conn, dbName, 'sesi', 'diarsipkan'))) {
      console.log('Menambahkan kolom sesi.diarsipkan…');
      await conn.query(`ALTER TABLE sesi ADD COLUMN diarsipkan BOOLEAN NOT NULL DEFAULT FALSE AFTER status`);
    }
  } finally {
    await conn.end();
  }
}

/**
 * Memastikan skema siap dan mengisi data contoh otomatis bila tabel guru masih kosong.
 */
export async function pastikanDatabaseSiap() {
  await pastikanSkema();
  const [baris] = await pool.query('SELECT COUNT(*) AS total FROM guru');
  if (Number(baris[0]?.total || 0) === 0) {
    console.log('Database masih kosong, mengisi data contoh awal…');
    await seed();
  }
}
