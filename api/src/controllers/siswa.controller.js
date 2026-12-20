import * as Siswa from '../models/siswa.model.js';
import { ok, gagal } from '../utils/respon.js';
import { pastikanMilik } from '../utils/milik.js';
import { ambilId, teks } from '../utils/validasi.js';

export const TIM = ['A', 'B', 'C', 'D'];

export function validasiSiswa(body) {
  const nama = teks(body.nama);
  const nis = teks(String(body.nis ?? ''));
  const timDefault = body.timDefault ?? 'A';
  if (!nama) return { pesan: 'Nama siswa wajib diisi' };
  if (!nis) return { pesan: 'NIS wajib diisi' };
  if (!/^[0-9A-Za-z.-]{1,20}$/.test(nis)) return { pesan: 'NIS maksimal 20 karakter (angka/huruf)' };
  if (!TIM.includes(timDefault)) return { pesan: 'Tim harus A, B, C, atau D' };
  return { nilai: { nama, nis, timDefault } };
}

export async function ubah(req, res) {
  const id = ambilId(req.params.id, 'ID siswa');
  const lama = pastikanMilik(await Siswa.cariById(id), req.guru.id, 'Siswa');

  const { pesan, nilai } = validasiSiswa(req.body);
  if (pesan) return gagal(res, pesan, 400);
  if (await Siswa.nisDipakai(lama.kelasId, nilai.nis, id)) {
    return gagal(res, `NIS ${nilai.nis} sudah terdaftar di kelas ini`, 409);
  }

  await Siswa.ubah(id, req.guru.id, nilai);
  const { guruId, ...siswa } = await Siswa.cariById(id);
  return ok(res, siswa, 'Data siswa tersimpan');
}

export async function hapus(req, res) {
  const id = ambilId(req.params.id, 'ID siswa');
  pastikanMilik(await Siswa.cariById(id), req.guru.id, 'Siswa');
  await Siswa.hapus(id, req.guru.id);
  return ok(res, null, 'Siswa dihapus');
}
