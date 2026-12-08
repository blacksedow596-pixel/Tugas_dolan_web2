# Dokumentasi REST API — DOLAN

Semua endpoint diawali `/api` dan mengembalikan format seragam:
- Berhasil: `{ "data": ..., "pesan": "..." }`
- Gagal: `{ "data": null, "pesan": "..." }`

## Warna Tim A–D (Wajib Sinkron Web & Mobile)
| Tim | Nama | Background (`bg`) | Teks (`fg`) |
|---|---|---|---|
| A | Komering | `#A5B4FC` | `#1E1B4B` |
| B | Ogan | `#FDBA74` | `#431407` |
| C | Lematang | `#5EEAD4` | `#042F2E` |
| D | Musi | `#F9A8D4` | `#500724` |

---

## Endpoint Guru (Header `Authorization: Bearer <token_guru>`)

### POST `/api/auth/login`
Login guru, mengembalikan token JWT dan profil guru.
Body:
```json
{ "email": "ratna@asalink.sch.id", "password": "guru123" }
```
Berhasil (200):
```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "guru": { "id": 1, "nama": "Bu Ratna Sari", "email": "ratna@asalink.sch.id", "mapel": "Matematika" }
  },
  "pesan": "Login berhasil"
}
```

### POST `/api/auth/pairing`
Menghubungkan perangkat SmartBoard menggunakan kode pairing.
Body:
```json
{ "kodePairing": "K7Q-29D", "nama": "SmartBoard XI IPA 2" }
```

### GET `/api/kuis` | POST `/api/kuis` | GET `/api/kuis/:id` | PUT `/api/kuis/:id` | DELETE `/api/kuis/:id`
CRUD kuis milik guru beserta detail soal-soalnya.

### POST `/api/soal` | PUT `/api/soal/:id` | DELETE `/api/soal/:id`
Menambah, mengubah, dan menghapus soal. Wajib memiliki tepat 1 opsi dengan `kunci: true`.
Body (`POST /api/soal`):
```json
{
  "kuisId": 1,
  "tipe": "pilihan_ganda",
  "teks": "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
  "bloom": "C3",
  "kesulitan": "sedang",
  "durasiDetik": 30,
  "pembahasan": "S10 = 5 × 22 = 110",
  "opsi": [
    { "huruf": "A", "teks": "100", "kunci": false },
    { "huruf": "B", "teks": "110", "kunci": true },
    { "huruf": "C", "teks": "120", "kunci": false },
    { "huruf": "D", "teks": "90", "kunci": false }
  ]
}
```

### GET `/api/kelas` | POST `/api/kelas` | PUT `/api/kelas/:id` | DELETE `/api/kelas/:id`
CRUD kelas guru (`kode_gabung` dibuat otomatis saat `POST /api/kelas`).

### GET `/api/kelas/:id/siswa` | POST `/api/kelas/:id/siswa` | PUT `/api/siswa/:id` | DELETE `/api/siswa/:id`
Mengelola daftar siswa di dalam kelas.

### GET `/api/sesi?status=` | POST `/api/sesi` | PUT `/api/sesi/:id` | DELETE `/api/sesi/:id`
Membuat dan mengelola sesi game (`kode_room` 6 digit dibuat otomatis saat `POST /api/sesi`).

### GET `/api/laporan/kelas/:id`
Rekap persentase akurasi jawaban siswa per level Bloom (`C1`–`C6`).

---

## Endpoint Aplikasi Mobile Siswa (Header `Authorization: Bearer <token_siswa>`)

### POST `/api/mobile/masuk`
Siswa masuk dengan kode kelas dan NIS.
Body:
```json
{ "kodeKelas": "KLS-7Q2", "nis": "20261040" }
```
Berhasil (200):
```json
{
  "data": {
    "token": "eyJhbGciOi...",
    "siswa": { "id": 1, "nama": "Rara Anggraini", "kelas": "XI IPA 2", "tim": "A" }
  },
  "pesan": "Berhasil masuk"
}
```
Gagal (404):
```json
{ "data": null, "pesan": "Kode kelas atau NIS tidak ditemukan" }
```

### GET `/api/mobile/beranda`
Mengambil sesi yang berlangsung, statistik akurasi, dan riwayat latihan siswa.

### POST `/api/mobile/sesi/gabung`
Body: `{ "kodeRoom": "482913" }`

### GET `/api/mobile/latihan`
Daftar kuis berstatus `siap` untuk latihan mandiri.

### POST `/api/mobile/latihan/:kuisId/mulai`
Memulai satu percobaan latihan (mengembalikan `percobaanId` dan daftar soal tanpa `is_kunci`).

### POST `/api/mobile/latihan/percobaan/:id/jawab`
Body: `{ "soalId": 1, "opsiId": 2, "yakin": "yakin", "waktuMs": 4200 }`

### GET `/api/mobile/latihan/percobaan/:id/hasil`
Skor akhir, akurasi per level Bloom, dan daftar ID soal yang salah.

### GET `/api/mobile/peringkat?periode=minggu`
Peringkat poin siswa di kelasnya.

---

## Riwayat Perubahan
- `v1.0.0`: Dokumentasi awal endpoint guru dan mobile sesuai spesifikasi DOLAN.
