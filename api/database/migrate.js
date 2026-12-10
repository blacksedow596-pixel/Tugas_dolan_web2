import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export async function ensureDatabase({ forceSeed = false } = {}) {
  const host = process.env.DB_HOST || 'localhost'
  const user = process.env.DB_USER || 'root'
  const password = process.env.DB_PASS || ''
  const dbName = process.env.DB_NAME || 'dolan'

  const conn = await mysql.createConnection({
    host,
    user,
    password,
    multipleStatements: true,
    charset: 'utf8mb4',
  })

  try {
    const schemaPath = path.join(__dirname, 'schema.sql')
    let schemaSql = fs.readFileSync(schemaPath, 'utf8')
    if (dbName !== 'dolan') {
      schemaSql = schemaSql
        .replace(/CREATE DATABASE IF NOT EXISTS dolan/g, `CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
        .replace(/USE dolan;/g, `USE \`${dbName}\`;`)
    }
    await conn.query(schemaSql)

    // Sinkronkan enum soal.tipe jika database lama masih memakai 'pilihan_ganda'/'benar_salah'
    const [colRows] = await conn.query(
      `SELECT COLUMN_TYPE
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'soal' AND COLUMN_NAME = 'tipe'`,
      [dbName],
    )
    const columnType = colRows[0]?.COLUMN_TYPE || ''
    if (columnType.includes('pilihan_ganda') || columnType.includes('benar_salah')) {
      await conn.query(
        `ALTER TABLE \`${dbName}\`.soal MODIFY COLUMN tipe ENUM('pilihan_ganda', 'benar_salah', 'pg', 'bs', 'isian') NOT NULL DEFAULT 'pg'`,
      )
      await conn.query(`UPDATE \`${dbName}\`.soal SET tipe = 'pg' WHERE tipe = 'pilihan_ganda'`)
      await conn.query(`UPDATE \`${dbName}\`.soal SET tipe = 'bs' WHERE tipe = 'benar_salah'`)
      await conn.query(
        `ALTER TABLE \`${dbName}\`.soal MODIFY COLUMN tipe ENUM('pg', 'bs', 'isian') NOT NULL DEFAULT 'pg'`,
      )
    }

    const [rows] = await conn.query(`SELECT COUNT(*) AS total FROM \`${dbName}\`.guru`)
    const sudahAdaData = rows[0]?.total > 0

    if (!sudahAdaData || forceSeed) {
      const seedPath = path.join(__dirname, 'seed.sql')
      let seedSql = fs.readFileSync(seedPath, 'utf8')
      if (dbName !== 'dolan') {
        seedSql = seedSql.replace(/USE dolan;/g, `USE \`${dbName}\`;`)
      }
      await conn.query(seedSql)
      return { migrated: true, seeded: true, dbName }
    }

    return { migrated: true, seeded: false, dbName }
  } finally {
    await conn.end()
  }
}

// Jalankan langsung lewat CLI: npm run migrate
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const forceSeed = process.argv.includes('--seed')
  ensureDatabase({ forceSeed })
    .then((res) => {
      console.log(
        `[Migrate] Database "${res.dbName}" siap (${res.seeded ? 'tabel dibuat + seed data diisi' : 'tabel sudah ada'}).`,
      )
      process.exit(0)
    })
    .catch((err) => {
      console.error('[Migrate] Gagal menyiapkan MySQL:', err.message)
      console.error('Pastikan MySQL di XAMPP sudah menyala dan cek api/.env.')
      process.exit(1)
    })
}
