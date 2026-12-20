import * as Dashboard from '../models/dashboard.model.js';
import { ok } from '../utils/respon.js';

export async function ringkasan(req, res) {
  const guruId = req.guru.id;
  const [soal, soalTerbaru, sesiPerStatus, sesiAktif] = await Promise.all([
    Dashboard.ringkasanSoal(guruId),
    Dashboard.soalTerbaru(guruId),
    Dashboard.jumlahSesiPerStatus(guruId),
    Dashboard.sesiAktif(guruId),
  ]);
  return ok(res, { ...soal, soalTerbaru, sesiPerStatus, sesiAktif });
}
