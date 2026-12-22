import * as Kelas from '../models/kelas.model.js';
import * as Siswa from '../models/siswa.model.js';
import * as Sesi from '../models/sesi.model.js';
import { ok, gagal } from '../utils/respon.js';
import { pastikanMilik } from '../utils/milik.js';
import { ambilId, teks, teksOpsional } from '../utils/validasi.js';
import { buatKodeGabung } from '../utils/kode.js';
import { validasiSiswa } from './siswa.controller.js';

function validasiKelas(body) {
  const nama = teks(body.nama);
  if (!nama) return { pesan: 'Nama kelas wajib diisi' };
  if (nama.length > 40) return { pesan: 'Nama kelas maksimal 40 karakter' };
  return { nilai: { nama, tahunAjaran: teksOpsional(body.tahunAjaran) } };
}

function tanpaGuruId(data) {
  const { guruId, ...sisa } = data;
  return sisa;
}

export async function daftar(req, res) {
  return ok(res, await Kelas.daftar(req.guru.id));
}

export async function buat(req, res) {
  const { pesan, nilai } = validasiKelas(req.body);
  if (pesan) return gagal(res, pesan, 400);
  const kodeGabung = await buatKodeGabung();
  const id = await Kelas.buat(req.guru.id, nilai, kodeGabung);
  return ok(res, tanpaGuruId(await Kelas.cariById(id)), 'Kelas dibuat', 201);
}

export async function ubah(req, res) {
  const id = ambilId(req.params.id, 'ID kelas');
  pastikanMilik(await Kelas.cariById(id), req.guru.id, 'Kelas');
  const { pesan, nilai } = validasiKelas(req.body);
  if (pesan) return gagal(res, pesan, 400);
  await Kelas.ubah(id, req.guru.id, nilai);
  return ok(res, tanpaGuruId(await Kelas.cariById(id)), 'Kelas tersimpan');
}

export async function hapus(req, res) {
  const id = ambilId(req.params.id, 'ID kelas');
  const kelas = pastikanMilik(await Kelas.cariById(id), req.guru.id, 'Kelas');
  const pemakaian = await Sesi.hitungPemakaian('kelas', id);
  if (pemakaian.total > 0) {
    return gagal(res, `Kelas masih dipakai ${pemakaian.total} sesi. Hapus sesinya terlebih dahulu.`, 409);
  }
  if (Number(kelas.jumlahSiswa) > 0) {
    return gagal(res, `Kelas masih memiliki ${kelas.jumlahSiswa} siswa. Pindahkan atau hapus siswa terlebih dahulu.`, 409);
  }
  await Kelas.hapus(id, req.guru.id);
  return ok(res, null, 'Kelas dihapus');
}

export async function daftarSiswa(req, res) {
  const id = ambilId(req.params.id, 'ID kelas');
  pastikanMilik(await Kelas.cariById(id), req.guru.id, 'Kelas');
  return ok(res, await Siswa.daftarByKelas(id));
}

export async function tambahSiswa(req, res) {
  const kelasId = ambilId(req.params.id, 'ID kelas');
  pastikanMilik(await Kelas.cariById(kelasId), req.guru.id, 'Kelas');

  const { pesan, nilai } = validasiSiswa(req.body);
  if (pesan) return gagal(res, pesan, 400);
  if (await Siswa.nisDipakai(kelasId, nilai.nis)) {
    return gagal(res, `NIS ${nilai.nis} sudah terdaftar di kelas ini`, 409);
  }

  const id = await Siswa.buat(kelasId, nilai);
  return ok(res, tanpaGuruId(await Siswa.cariById(id)), 'Siswa ditambahkan', 201);
}

// Acak urutan siswa lalu bagikan bergiliran ke tim A, B, C, D agar jumlahnya merata.
export async function acakTim(req, res) {
  const kelasId = ambilId(req.params.id, 'ID kelas');
  pastikanMilik(await Kelas.cariById(kelasId), req.guru.id, 'Kelas');

  const siswa = await Siswa.daftarByKelas(kelasId);
  for (let i = siswa.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [siswa[i], siswa[j]] = [siswa[j], siswa[i]];
  }
  const tim = ['A', 'B', 'C', 'D'];
  for (let i = 0; i < siswa.length; i++) {
    await Siswa.ubahTim(siswa[i].id, tim[i % 4]);
  }
  return ok(res, await Siswa.daftarByKelas(kelasId), 'Tim dibagi secara acak');
}
