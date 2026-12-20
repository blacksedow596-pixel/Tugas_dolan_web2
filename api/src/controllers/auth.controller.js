import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as Guru from '../models/guru.model.js';
import { ok, gagal } from '../utils/respon.js';
import { teks, teksOpsional } from '../utils/validasi.js';

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function login(req, res) {
  const email = teks(req.body.email).toLowerCase();
  const rawPass = req.body.kataSandi ?? req.body.password;
  const kataSandi = typeof rawPass === 'string' ? rawPass : '';
  if (!email || !kataSandi) {
    return gagal(res, 'Email dan kata sandi wajib diisi', 400);
  }

  const hasil = await Guru.cariUntukLogin(email);
  const cocok = hasil && (await bcrypt.compare(kataSandi, hasil.passwordHash));
  if (!cocok) {
    return gagal(res, 'Email atau kata sandi salah', 401);
  }

  const token = jwt.sign({ id: hasil.guru.id, peran: 'guru' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_GURU_EXPIRES || '8h',
  });
  return ok(res, { token, guru: hasil.guru }, 'Login berhasil');
}

export async function saya(req, res) {
  const guru = await Guru.cariById(req.guru.id);
  if (!guru) return gagal(res, 'Akun guru tidak ditemukan', 404);
  return ok(res, guru);
}

export async function ubahProfil(req, res) {
  const nama = teks(req.body.nama);
  const email = teks(req.body.email).toLowerCase();
  if (!nama) return gagal(res, 'Nama wajib diisi', 400);
  if (!POLA_EMAIL.test(email)) return gagal(res, 'Format email tidak valid', 400);
  if (await Guru.emailDipakaiGuruLain(email, req.guru.id)) {
    return gagal(res, 'Email sudah dipakai akun lain', 409);
  }

  await Guru.ubahProfil(req.guru.id, {
    nama,
    email,
    mapel: teksOpsional(req.body.mapel),
    sekolah: teksOpsional(req.body.sekolah),
  });
  return ok(res, await Guru.cariById(req.guru.id), 'Profil tersimpan');
}

export async function gantiKataSandi(req, res) {
  const { kataSandiLama, kataSandiBaru } = req.body;
  if (typeof kataSandiLama !== 'string' || typeof kataSandiBaru !== 'string') {
    return gagal(res, 'Kata sandi lama dan baru wajib diisi', 400);
  }
  if (kataSandiBaru.length < 8) {
    return gagal(res, 'Kata sandi baru minimal 8 karakter', 400);
  }

  const hashLama = await Guru.ambilHash(req.guru.id);
  if (!hashLama || !(await bcrypt.compare(kataSandiLama, hashLama))) {
    return gagal(res, 'Kata sandi lama salah', 400);
  }

  await Guru.ubahHash(req.guru.id, await bcrypt.hash(kataSandiBaru, 10));
  return ok(res, null, 'Kata sandi berhasil diganti');
}
