# DOLAN (Digital Olah Logika Ajar Nusantara) — Pemrograman Web II

Satu repositori untuk backend REST + Socket.io (`api/`), frontend React Guru & SmartBoard (`web/`), serta dokumentasi kontrak API untuk tim Mobile (`docs/`).

## Struktur Repositori

```text
DOLAN1/
├── api/     ← Express + MySQL + Socket.io + database/schema.sql & seed.sql
├── web/     ← React + Vite + React Router (/guru/* dan /arena/*)
└── docs/    ← API.md, EVENTS.md, dolan.postman_collection.json
```

## Cara Menjalankan di Komputer Lokal

### 1. Siapkan Database MySQL (XAMPP / MySQL Server)
```bash
mysql -u root -p < api/database/schema.sql
mysql -u root -p dolan < api/database/seed.sql
```

### 2. Jalankan Backend API (Terminal 1)
```bash
cd api
copy .env.example .env
npm install
npm run dev
# Berjalan di http://localhost:3000
```

### 3. Jalankan Frontend Web Guru & SmartBoard (Terminal 2)
```bash
cd web
copy .env.example .env
npm install
npm run dev
# Dashboard Guru : http://localhost:5173/guru/bank-soal
# SmartBoard     : http://localhost:5173/arena
```

## Tahap Integrasi (`PAKAI_DUMMY`)
- Saat mengerjakan tampilan UI tanpa database aktif, biarkan `PAKAI_DUMMY = true` di `web/src/services/api.js`.
- Setelah MySQL & `api/` aktif dan endpoint sudah dites lewat `docs/dolan.postman_collection.json`, ubah `PAKAI_DUMMY = false` agar frontend langsung terhubung ke Express + MySQL.
