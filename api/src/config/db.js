import 'dotenv/config';
import mysql from 'mysql2/promise';

// Satu pool koneksi dipakai bersama oleh semua model.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dolan',
  waitForConnections: true,
  connectionLimit: 10,
  // DATETIME dikembalikan apa adanya ("2026-12-15 07:30:00") agar tidak bergeser zona waktu.
  dateStrings: true,
});
