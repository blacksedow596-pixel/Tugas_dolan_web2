# DOLAN (Digital Olah Logika Ajar Nusantara) — Pemrograman Web II

Satu repositori untuk backend REST + Socket.io (`api/`), frontend React Guru & SmartBoard (`web/`), serta dokumentasi kontrak API untuk tim Mobile (`docs/`).

## Struktur Repositori

```text
DOLAN1/
├── api/     ← Express + MySQL + Socket.io + database/schema.sql, seed.sql, migrate.js
├── web/     ← React + Vite + React Router (/login, /guru/*, /arena/*)
└── docs/    ← API.md, EVENTS.md, dolan.postman_collection.json
```

## Cara Menjalankan di Komputer Lokal (Tanpa Ekspor/Impor SQL Manual)

Pastikan **MySQL (XAMPP)** sudah menyala. Database `dolan`, 12 tabel, dan 34 soal contoh akan dibuat **otomatis** oleh script migrasi.

### 1. Jalankan Backend API + Auto Migrate (Terminal 1)
```bash
cd api
copy .env.example .env
npm install
npm run migrate
npm run dev
# Berjalan di http://localhost:3000
```
*(Catatan: `npm run dev` juga otomatis mengecek & membuat database jika belum ada.)*

### 2. Jalankan Frontend Web Guru & SmartBoard (Terminal 2)
```bash
cd web
copy .env.example .env
npm install
npm run dev
# Login Guru     : http://localhost:5173/login (ratna@asalink.sch.id / guru123)
# Dashboard Guru : http://localhost:5173/guru/bank-soal
# SmartBoard     : http://localhost:5173/arena
```

## Mode Data (`PAKAI_DUMMY`)
- `PAKAI_DUMMY = false` (default saat ini) di `web/src/services/api.js` terhubung langsung ke MySQL melalui `api/`.
- Ubah ke `true` jika ingin menjalankan tampilan frontend saja secara offline tanpa MySQL.
