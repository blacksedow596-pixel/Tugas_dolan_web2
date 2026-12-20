import * as Laporan from '../models/laporan.model.js';
import * as Kelas from '../models/kelas.model.js';
import * as Kuis from '../models/kuis.model.js';
import { ok } from '../utils/respon.js';
import { pastikanMilik } from '../utils/milik.js';
import { ambilId, tanggal } from '../utils/validasi.js';

const BATAS_PERLU_PERHATIAN = 60; // akurasi di bawah 60% dianggap perlu perhatian

export async function kelas(req, res) {
  const kelasId = ambilId(req.params.id, 'ID kelas');
  const kelas = pastikanMilik(await Kelas.cariById(kelasId), req.guru.id, 'Kelas');

  const filter = {
    kuisId: req.query.kuisId ? ambilId(req.query.kuisId, 'Kuis') : null,
    dari: tanggal(req.query.dari, 'Tanggal "dari"'),
    sampai: tanggal(req.query.sampai, 'Tanggal "sampai"'),
  };
  if (filter.kuisId) {
    pastikanMilik(await Kuis.cariById(filter.kuisId), req.guru.id, 'Kuis');
  }

  const [akurasiBloom, perSiswa, soalTersulit, jumlahSesi] = await Promise.all([
    Laporan.akurasiPerBloom(kelasId, filter),
    Laporan.akurasiPerSiswa(kelasId, filter),
    Laporan.soalTersulit(kelasId, filter),
    Laporan.jumlahSesiSelesai(kelasId, filter),
  ]);

  const rataRataSkor = perSiswa.length === 0
    ? 0
    : Math.round(perSiswa.reduce((total, s) => total + s.akurasi, 0) / perSiswa.length);
  const partisipasi = kelas.jumlahSiswa === 0
    ? 0
    : Math.round((perSiswa.length / kelas.jumlahSiswa) * 100);
  const hots = akurasiBloom.filter((b) => ['C4', 'C5', 'C6'].includes(b.bloom));
  const jawabanHots = hots.reduce((t, b) => t + b.jumlahJawaban, 0);
  const benarHots = hots.reduce((t, b) => t + b.benar, 0);

  return ok(res, {
    kelas: { id: kelas.id, nama: kelas.nama, jumlahSiswa: kelas.jumlahSiswa },
    filter,
    ringkasan: {
      jumlahSesi,
      rataRataSkor,
      partisipasi,
      akurasiHots: jawabanHots === 0 ? 0 : Math.round((benarHots / jawabanHots) * 100),
      jumlahJawaban: akurasiBloom.reduce((t, b) => t + b.jumlahJawaban, 0),
    },
    akurasiBloom,
    siswaPerluPerhatian: perSiswa.filter((s) => s.akurasi < BATAS_PERLU_PERHATIAN).slice(0, 5),
    soalTersulit,
  });
}
