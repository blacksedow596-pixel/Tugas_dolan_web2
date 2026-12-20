-- Skema database DOLAN, sesuai ERD-DOLAN.drawio.
-- Bash (macOS/Linux/Git Bash): mysql -u root -p < database/schema.sql
-- Windows PowerShell (XAMPP default install path):
-- cmd /c ""C:\xampp\mysql\bin\mysql.exe" -u root -p < database\schema.sql"
-- Perhatian: menjalankan ulang file ini MENGHAPUS semua tabel dan datanya.

CREATE DATABASE IF NOT EXISTS dolan CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dolan;

DROP TABLE IF EXISTS jawaban;
DROP TABLE IF EXISTS latihan;
DROP TABLE IF EXISTS petak_sawah;
DROP TABLE IF EXISTS peserta_sesi;
DROP TABLE IF EXISTS sesi_progres;
DROP TABLE IF EXISTS sesi;
DROP TABLE IF EXISTS opsi;
DROP TABLE IF EXISTS soal;
DROP TABLE IF EXISTS kuis;
DROP TABLE IF EXISTS siswa;
DROP TABLE IF EXISTS kelas;
DROP TABLE IF EXISTS smartboard;
DROP TABLE IF EXISTS guru;

CREATE TABLE guru (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  mapel VARCHAR(60),
  sekolah VARCHAR(120),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE smartboard (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  nama VARCHAR(80) NOT NULL,
  kode_pairing VARCHAR(10),
  terakhir_aktif DATETIME,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE kelas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  nama VARCHAR(40) NOT NULL,
  tahun_ajaran VARCHAR(20),
  kode_gabung VARCHAR(10) NOT NULL UNIQUE,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE siswa (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kelas_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  nis VARCHAR(20) NOT NULL,
  tim_default CHAR(1) DEFAULT 'A',
  login_terakhir DATETIME,
  UNIQUE KEY uk_siswa_kelas_nis (kelas_id, nis),
  FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
);

CREATE TABLE kuis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  judul VARCHAR(150) NOT NULL,
  mapel VARCHAR(60) NOT NULL,
  bab VARCHAR(60),
  kelas_sasaran VARCHAR(10),
  status ENUM('draf','siap') DEFAULT 'draf',
  diarsipkan BOOLEAN NOT NULL DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
);

CREATE TABLE soal (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kuis_id INT NOT NULL,
  tipe ENUM('pilihan_ganda','benar_salah','isian') NOT NULL,
  teks TEXT NOT NULL,
  bloom ENUM('C1','C2','C3','C4','C5','C6') NOT NULL,
  kesulitan ENUM('mudah','sedang','sulit') DEFAULT 'sedang',
  durasi_detik INT DEFAULT 30,
  pembahasan TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
);

CREATE TABLE opsi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  soal_id INT NOT NULL,
  huruf CHAR(1) NOT NULL,
  teks VARCHAR(255) NOT NULL,
  is_kunci BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE
);

-- jumlah_soal adalah tambahan dari ERD awal: guru memilih jumlah soal saat membuat sesi.
CREATE TABLE sesi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  guru_id INT NOT NULL,
  kuis_id INT NOT NULL,
  kelas_id INT NOT NULL,
  nama VARCHAR(100) NOT NULL,
  template ENUM('speed_clash','rebut_sawah') NOT NULL,
  mode ENUM('latihan','arena') DEFAULT 'latihan',
  jumlah_soal INT DEFAULT 10,
  durasi_detik INT NULL DEFAULT NULL,
  kode_room CHAR(6) NOT NULL UNIQUE,
  status ENUM('draf','terjadwal','berlangsung','selesai') DEFAULT 'draf',
  diarsipkan BOOLEAN NOT NULL DEFAULT FALSE,
  jadwal DATETIME,
  mulai_at DATETIME,
  selesai_at DATETIME,
  FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE,
  FOREIGN KEY (kuis_id) REFERENCES kuis(id),
  FOREIGN KEY (kelas_id) REFERENCES kelas(id)
);

CREATE TABLE sesi_progres (
  sesi_id INT PRIMARY KEY,
  soal_id INT NOT NULL,
  mulai_ms BIGINT UNSIGNED NOT NULL,
  jawaban_ditampilkan BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE
);

CREATE TABLE peserta_sesi (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT NOT NULL,
  siswa_id INT NOT NULL,
  tim CHAR(1),
  poin INT DEFAULT 0,
  tereliminasi BOOLEAN DEFAULT FALSE,
  UNIQUE KEY uk_peserta (sesi_id, siswa_id),
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE
);

CREATE TABLE petak_sawah (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sesi_id INT NOT NULL,
  baris TINYINT NOT NULL,
  kolom TINYINT NOT NULL,
  nilai INT NOT NULL,
  tim_pemilik CHAR(1) NULL,
  UNIQUE KEY uk_petak (sesi_id, baris, kolom),
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE
);

CREATE TABLE latihan (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT NOT NULL,
  kuis_id INT NULL,
  paket_id VARCHAR(64) NULL,
  paket_judul VARCHAR(150) NULL,
  skor INT,
  mulai_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  selesai_at DATETIME,
  FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
);

-- Satu jawaban berasal dari sesi ATAU latihan, tidak keduanya (lihat CHECK di bawah).
CREATE TABLE jawaban (
  id INT AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT NOT NULL,
  soal_id INT NOT NULL,
  opsi_id INT NULL,
  sesi_id INT NULL,
  latihan_id INT NULL,
  isian VARCHAR(255) NULL,
  benar BOOLEAN NOT NULL,
  waktu_ms INT,
  yakin ENUM('ragu','cukup','yakin') NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  FOREIGN KEY (soal_id) REFERENCES soal(id) ON DELETE CASCADE,
  FOREIGN KEY (opsi_id) REFERENCES opsi(id) ON DELETE SET NULL,
  FOREIGN KEY (sesi_id) REFERENCES sesi(id) ON DELETE CASCADE,
  FOREIGN KEY (latihan_id) REFERENCES latihan(id) ON DELETE CASCADE,
  CHECK ((sesi_id IS NULL) <> (latihan_id IS NULL))
);
