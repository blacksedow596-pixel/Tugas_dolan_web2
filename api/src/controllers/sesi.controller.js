import * as Sesi from '../models/sesi.model.js'

export async function ambilSemua(req, res, next) {
  try {
    const data = await Sesi.daftarSesi(req.guru.id, req.query.status)
    res.json({ data, pesan: 'Daftar sesi diambil' })
  } catch (err) {
    next(err)
  }
}

export async function buat(req, res, next) {
  try {
    const { kuisId, nama } = req.body
    if (!kuisId || !nama) {
      return res.status(400).json({ data: null, pesan: 'Kuis dan nama sesi wajib diisi' })
    }
    const data = await Sesi.buatSesi({ ...req.body, guruId: req.guru.id })
    res.status(201).json({ data, pesan: 'Sesi dibuat' })
  } catch (err) {
    next(err)
  }
}

export async function ubah(req, res, next) {
  try {
    const data = await Sesi.ubahSesi(req.params.id, req.guru.id, req.body)
    if (!data) return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan' })
    res.json({ data, pesan: 'Sesi diperbarui' })
  } catch (err) {
    next(err)
  }
}

export async function hapus(req, res, next) {
  try {
    const ok = await Sesi.hapusSesi(req.params.id, req.guru.id)
    if (!ok) return res.status(404).json({ data: null, pesan: 'Sesi tidak ditemukan' })
    res.json({ data: { id: Number(req.params.id) }, pesan: 'Sesi dihapus' })
  } catch (err) {
    next(err)
  }
}
