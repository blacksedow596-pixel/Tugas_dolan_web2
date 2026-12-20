import * as Soal from '../models/soal.model.js';
import * as Kuis from '../models/kuis.model.js';
import { ok, gagal } from '../utils/respon.js';
import { pastikanMilik } from '../utils/milik.js';
import { ambilId } from '../utils/validasi.js';
import { validasiSoal } from '../utils/validasiSoal.js';

async function soalUntukRespons(id) {
  const soal = await Soal.cariById(id);
  delete soal.guruId;
  return soal;
}

export async function daftar(req, res) {
  const kuisId = req.query.kuisId ? ambilId(req.query.kuisId, 'Kuis') : null;
  if (kuisId) {
    pastikanMilik(await Kuis.cariById(kuisId), req.guru.id, 'Kuis');
  }
  return ok(res, await Soal.daftarByGuru(req.guru.id, kuisId));
}

export async function detail(req, res) {
  const id = ambilId(req.params.id, 'ID soal');
  pastikanMilik(await Soal.cariById(id), req.guru.id, 'Soal');
  return ok(res, await soalUntukRespons(id));
}

export async function buat(req, res) {
  const kuisId = ambilId(req.body.kuisId, 'Kuis');
  pastikanMilik(await Kuis.cariById(kuisId), req.guru.id, 'Kuis');

  const { pesan, nilai } = validasiSoal(req.body);
  if (pesan) return gagal(res, pesan, 400);

  const id = await Soal.buat(kuisId, nilai);
  return ok(res, await soalUntukRespons(id), 'Soal tersimpan', 201);
}

export async function ubah(req, res) {
  const id = ambilId(req.params.id, 'ID soal');
  const lama = pastikanMilik(await Soal.cariById(id), req.guru.id, 'Soal');

  // Soal boleh dipindah ke kuis lain, asalkan kuis itu juga milik guru ini.
  const kuisId = req.body.kuisId === undefined ? lama.kuisId : ambilId(req.body.kuisId, 'Kuis');
  if (kuisId !== lama.kuisId) {
    pastikanMilik(await Kuis.cariById(kuisId), req.guru.id, 'Kuis');
  }

  const { pesan, nilai } = validasiSoal(req.body);
  if (pesan) return gagal(res, pesan, 400);

  await Soal.ubah(id, req.guru.id, kuisId, nilai);
  return ok(res, await soalUntukRespons(id), 'Soal tersimpan');
}

export async function hapus(req, res) {
  const id = ambilId(req.params.id, 'ID soal');
  pastikanMilik(await Soal.cariById(id), req.guru.id, 'Soal');
  await Soal.hapus(id, req.guru.id);
  return ok(res, null, 'Soal dihapus');
}
