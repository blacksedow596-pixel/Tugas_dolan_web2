import * as Sesi from '../models/sesi.model.js';
import * as SesiProgres from '../models/sesiProgres.model.js';
import * as Kuis from '../models/kuis.model.js';
import * as Kelas from '../models/kelas.model.js';
import * as Soal from '../models/soal.model.js';
import { ok, gagal } from '../utils/respon.js';
import { pastikanMilik } from '../utils/milik.js';
import { GalatHttp } from '../utils/GalatHttp.js';
import { ambilId, teks, tanggalWaktu } from '../utils/validasi.js';
import { buatKodeRoom } from '../utils/kode.js';

const STATUS = ['draf', 'terjadwal', 'berlangsung', 'selesai'];
const TEMPLATE = ['speed_clash', 'rebut_sawah'];
const MODE = ['latihan', 'arena'];

// Periksa data sesi lengkap, termasuk kepemilikan kuis dan kelas.
// Melempar GalatHttp bila tidak valid; mengembalikan data yang sudah dirapikan.
async function validasiSesi(data, guruId) {
  const nama = teks(data.nama);
  if (!nama) throw new GalatHttp(400, 'Nama sesi wajib diisi');
  if (nama.length > 100) throw new GalatHttp(400, 'Nama sesi maksimal 100 karakter');
  if (!TEMPLATE.includes(data.template)) throw new GalatHttp(400, 'Template harus speed_clash atau rebut_sawah');
  if (!MODE.includes(data.mode)) throw new GalatHttp(400, 'Mode harus latihan atau arena');
  if (!STATUS.includes(data.status)) throw new GalatHttp(400, 'Status sesi tidak valid');

  const kelasId = ambilId(data.kelasId, 'Kelas');
  pastikanMilik(await Kelas.cariById(kelasId), guruId, 'Kelas');

  const kuisId = ambilId(data.kuisId, 'Kuis');
  const kuis = pastikanMilik(await Kuis.cariById(kuisId), guruId, 'Kuis');
  if (kuis.jumlahSoal === 0) {
    throw new GalatHttp(400, 'Kuis ini belum punya soal, tambahkan soal terlebih dahulu');
  }

  const jumlahSoal = Number(data.jumlahSoal ?? kuis.jumlahSoal);
  if (!Number.isInteger(jumlahSoal) || jumlahSoal < 1) {
    throw new GalatHttp(400, 'Jumlah soal harus bilangan bulat minimal 1');
  }
  if (jumlahSoal > kuis.jumlahSoal) {
    throw new GalatHttp(400, `Kuis ini hanya memiliki ${kuis.jumlahSoal} soal`);
  }

  let durasiDetik = null;
  if (data.durasiDetik !== undefined && data.durasiDetik !== null && data.durasiDetik !== '') {
    durasiDetik = Number(data.durasiDetik);
    if (!Number.isInteger(durasiDetik) || durasiDetik < 5 || durasiDetik > 300) {
      throw new GalatHttp(400, 'Durasi per soal harus bilangan bulat antara 5 sampai 300 detik');
    }
  }

  return {
    nama,
    kuisId,
    kelasId,
    template: data.template,
    mode: data.mode,
    jumlahSoal,
    durasiDetik,
    status: data.status,
    jadwal: tanggalWaktu(data.jadwal),
  };
}

function tanpaGuruId(sesi) {
  const { guruId, ...sisa } = sesi;
  return sisa;
}

export async function daftar(req, res) {
  const { status, kodeRoom } = req.query;
  const arsip = String(req.query.arsip ?? (kodeRoom ? 'semua' : 'false'));
  if (status && !STATUS.includes(status)) {
    return gagal(res, 'Filter status harus draf, terjadwal, berlangsung, atau selesai', 400);
  }
  return ok(res, await Sesi.daftar(req.guru.id, { status, kodeRoom, arsip }));
}

export async function detail(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  const peserta = await Sesi.ambilPeserta(id);
  return ok(res, { ...tanpaGuruId(sesi), peserta });
}

// Untuk smartboard: soal lengkap dengan kunci dan pembahasan, sebanyak jumlah_soal sesi.
export async function soal(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  const daftarSoal = await Soal.daftarByKuis(sesi.kuisId, sesi.jumlahSoal);
  if (sesi.durasiDetik) {
    return ok(res, daftarSoal.map((s) => ({ ...s, durasiDetik: sesi.durasiDetik })));
  }
  return ok(res, daftarSoal);
}

export async function progres(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  return ok(res, { ...await SesiProgres.cari(id), serverNowMs: Date.now() });
}

export async function ubahProgres(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  if (sesi.status !== 'berlangsung') {
    return gagal(res, 'Sesi harus berlangsung untuk mengubah soal aktif', 409);
  }

  const soalId = ambilId(req.body.soalId, 'ID soal');
  if (typeof req.body.jawabanDitampilkan !== 'boolean') {
    return gagal(res, 'jawabanDitampilkan harus berupa boolean', 400);
  }
  const soal = await Soal.daftarByKuis(sesi.kuisId, sesi.jumlahSoal);
  if (!soal.some((item) => item.id === soalId)) {
    return gagal(res, 'Soal tidak termasuk dalam sesi ini', 400);
  }

  return ok(
    res,
    { ...await SesiProgres.ubah(id, soalId, req.body.jawabanDitampilkan), serverNowMs: Date.now() },
    'Progres sesi tersimpan'
  );
}

export async function petak(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  if (sesi.template !== 'rebut_sawah') {
    return gagal(res, 'Sesi ini tidak memakai template Rebut Sawah', 400);
  }
  return ok(res, await Sesi.ambilPetak(id));
}

export async function klaimPetak(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const petakId = ambilId(req.params.petakId, 'ID petak');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  if (sesi.template !== 'rebut_sawah') {
    return gagal(res, 'Sesi ini tidak memakai template Rebut Sawah', 400);
  }
  const petakLama = await Sesi.cariPetakById(id, petakId);
  if (!petakLama) return gagal(res, 'Petak tidak ditemukan', 404);

  const timPemilik = req.body.timPemilik ?? null;
  if (timPemilik !== null && !['A', 'B', 'C', 'D'].includes(timPemilik)) {
    return gagal(res, 'Tim pemilik harus A, B, C, D, atau null', 400);
  }
  if (timPemilik && petakLama.timPemilik && petakLama.timPemilik !== timPemilik) {
    return gagal(res, `Petak ini sudah dimiliki Tim ${petakLama.timPemilik}`, 409);
  }

  const hasil = await Sesi.klaimPetak(id, petakId, timPemilik);
  return ok(res, hasil, timPemilik ? 'Petak berhasil diklaim' : 'Petak dikosongkan');
}

export async function statistik(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  const soalId = ambilId(req.query.soalId, 'ID soal');
  return ok(res, await Sesi.statistikSoal(id, soalId));
}

export async function buat(req, res) {
  const status = req.body.status ?? 'draf';
  if (!['draf', 'terjadwal'].includes(status)) {
    return gagal(res, 'Sesi baru hanya bisa disimpan sebagai draf atau terjadwal', 400);
  }
  const nilai = await validasiSesi(
    { mode: 'latihan', ...req.body, status },
    req.guru.id
  );

  const kodeRoom = await buatKodeRoom();
  const id = await Sesi.buat(req.guru.id, nilai, kodeRoom);
  if (nilai.template === 'rebut_sawah') await Sesi.buatPetak(id);

  return ok(res, tanpaGuruId(await Sesi.cariById(id)), 'Sesi dibuat', 201);
}

// Body boleh berisi sebagian field saja, misalnya { "status": "berlangsung" }.
export async function ubah(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const lama = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');

  const gabungan = {
    nama: lama.nama,
    kuisId: lama.kuisId,
    kelasId: lama.kelasId,
    template: lama.template,
    mode: lama.mode,
    jumlahSoal: lama.jumlahSoal,
    durasiDetik: lama.durasiDetik,
    status: lama.status,
    jadwal: lama.jadwal,
    ...req.body,
  };
  const nilai = await validasiSesi(gabungan, req.guru.id);

  await Sesi.ubah(id, req.guru.id, nilai, {
    catatMulai: nilai.status === 'berlangsung' && lama.status !== 'berlangsung',
    catatSelesai: nilai.status === 'selesai' && lama.status !== 'selesai',
  });

  const petakSudahAda = (await Sesi.ambilPetak(id)).length > 0;
  if (nilai.template === 'rebut_sawah' && !petakSudahAda) await Sesi.buatPetak(id);

  return ok(res, tanpaGuruId(await Sesi.cariById(id)), 'Sesi tersimpan');
}

export async function duplikat(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const lama = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');

  const nilai = await validasiSesi(
    {
      ...lama,
      durasiDetik: lama.durasiDetik,
      nama: `${lama.nama} (salinan)`.slice(0, 100),
      status: 'draf',
      jadwal: null,
    },
    req.guru.id
  );
  const kodeRoom = await buatKodeRoom();
  const idBaru = await Sesi.buat(req.guru.id, nilai, kodeRoom);
  if (nilai.template === 'rebut_sawah') await Sesi.buatPetak(idBaru);

  return ok(res, tanpaGuruId(await Sesi.cariById(idBaru)), 'Sesi digandakan sebagai draf', 201);
}

export async function arsip(req, res) {
  const id = ambilId(req.params.id, 'ID sesi');
  const sesi = pastikanMilik(await Sesi.cariById(id), req.guru.id, 'Sesi');
  const diarsipkan = req.body.diarsipkan !== undefined ? Boolean(req.body.diarsipkan) : !sesi.diarsipkan;
  if (diarsipkan && sesi.status === 'berlangsung') {
    return gagal(res, 'Sesi yang sedang berlangsung belum bisa diarsipkan. Selesaikan dulu.', 409);
  }
  await Sesi.setArsip(id, req.guru.id, diarsipkan);
  return ok(res, tanpaGuruId(await Sesi.cariById(id)), diarsipkan ? 'Sesi diarsipkan' : 'Sesi dipulihkan');
}

export async function hapus(req, res) {
  return gagal(res, 'Sesi tidak boleh dihapus. Gunakan fitur arsip agar data tetap tersimpan.', 403);
}
