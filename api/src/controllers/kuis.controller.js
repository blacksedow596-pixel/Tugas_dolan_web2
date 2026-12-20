import * as Kuis from '../models/kuis.model.js';
import * as Soal from '../models/soal.model.js';
import * as Sesi from '../models/sesi.model.js';
import { ok, gagal } from '../utils/respon.js';
import { pastikanMilik } from '../utils/milik.js';
import { ambilId, teks, teksOpsional } from '../utils/validasi.js';

// Periksa body kuis. Hasil: { pesan } bila tidak valid, atau { nilai }.
function validasiKuis(body) {
  const judul = teks(body.judul);
  const mapel = teks(body.mapel);
  const status = body.status ?? 'draf';
  if (!judul) return { pesan: 'Judul kuis wajib diisi' };
  if (judul.length > 150) return { pesan: 'Judul kuis maksimal 150 karakter' };
  if (!mapel) return { pesan: 'Mata pelajaran wajib diisi' };
  if (!['draf', 'siap'].includes(status)) return { pesan: 'Status kuis harus draf atau siap' };
  const kelasSasaran = teksOpsional(body.kelasSasaran);
  if (kelasSasaran && kelasSasaran.length > 10) return { pesan: 'Kelas sasaran maksimal 10 karakter' };
  return { nilai: { judul, mapel, bab: teksOpsional(body.bab), kelasSasaran, status } };
}

export async function daftar(req, res) {
  const arsip = String(req.query.arsip ?? 'false');
  return ok(res, await Kuis.daftar(req.guru.id, { arsip }));
}

export async function detail(req, res) {
  const id = ambilId(req.params.id, 'ID kuis');
  const kuis = pastikanMilik(await Kuis.cariById(id), req.guru.id, 'Kuis');
  const soal = await Soal.daftarByKuis(id);
  delete kuis.guruId;
  return ok(res, { ...kuis, soal });
}

export async function buat(req, res) {
  const { pesan, nilai } = validasiKuis(req.body);
  if (pesan) return gagal(res, pesan, 400);
  if (nilai.status === 'siap') {
    return gagal(res, 'Kuis baru belum punya soal, simpan sebagai draf dulu', 400);
  }
  const id = await Kuis.buat(req.guru.id, nilai);
  const kuis = await Kuis.cariById(id);
  delete kuis.guruId;
  return ok(res, kuis, 'Kuis dibuat', 201);
}

export async function ubah(req, res) {
  const id = ambilId(req.params.id, 'ID kuis');
  const lama = pastikanMilik(await Kuis.cariById(id), req.guru.id, 'Kuis');
  const { pesan, nilai } = validasiKuis(req.body);
  if (pesan) return gagal(res, pesan, 400);
  if (nilai.status === 'siap' && lama.jumlahSoal === 0) {
    return gagal(res, 'Kuis tanpa soal belum bisa ditandai siap', 400);
  }
  await Kuis.ubah(id, req.guru.id, nilai);
  const kuis = await Kuis.cariById(id);
  delete kuis.guruId;
  return ok(res, kuis, 'Kuis tersimpan');
}

export async function arsip(req, res) {
  const id = ambilId(req.params.id, 'ID kuis');
  const kuis = pastikanMilik(await Kuis.cariById(id), req.guru.id, 'Kuis');
  const diarsipkan = req.body.diarsipkan !== undefined ? Boolean(req.body.diarsipkan) : !kuis.diarsipkan;

  if (diarsipkan) {
    const pemakaian = await Sesi.hitungPemakaian('kuis', id);
    if (pemakaian.berlangsung > 0) {
      return gagal(res, 'Kuis sedang dipakai sesi yang berlangsung dan belum bisa diarsipkan', 409);
    }
  }

  await Kuis.setArsip(id, req.guru.id, diarsipkan);
  const terbaru = await Kuis.cariById(id);
  delete terbaru.guruId;
  return ok(res, terbaru, diarsipkan ? 'Bank soal diarsipkan' : 'Bank soal dipulihkan');
}

export async function hapus(req, res) {
  return gagal(res, 'Bank soal tidak boleh dihapus. Gunakan fitur arsip agar data tetap tersimpan.', 403);
}
