import * as Laporan from '../models/laporan.model.js'

export async function rekapKelas(req, res, next) {
  try {
    const data = await Laporan.akurasiBloomKelas(req.params.id)
    res.json({ data, pesan: 'Rekap akurasi per level Bloom diambil' })
  } catch (err) {
    next(err)
  }
}
