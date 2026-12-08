import * as Kuis from '../models/kuis.model.js'

export async function ambilSemua(req, res, next) {
  try {
    const data = await Kuis.daftarKuis(req.guru.id)
    res.json({ data, pesan: 'Daftar kuis diambil' })
  } catch (err) {
    next(err)
  }
}

export async function ambilDetail(req, res, next) {
  try {
    const data = await Kuis.detailKuis(req.params.id, req.guru.id)
    if (!data) return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan' })
    res.json({ data, pesan: 'Detail kuis diambil' })
  } catch (err) {
    next(err)
  }
}

export async function buat(req, res, next) {
  try {
    const { judul, mapel, bab } = req.body
    if (!judul || !mapel || !bab) {
      return res.status(400).json({ data: null, pesan: 'Judul, mapel, dan bab wajib diisi' })
    }
    const data = await Kuis.buatKuis({ ...req.body, guruId: req.guru.id })
    res.status(201).json({ data, pesan: 'Kuis berhasil dibuat' })
  } catch (err) {
    next(err)
  }
}

export async function ubah(req, res, next) {
  try {
    const data = await Kuis.ubahKuis(req.params.id, req.guru.id, req.body)
    if (!data) return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan' })
    res.json({ data, pesan: 'Kuis berhasil diperbarui' })
  } catch (err) {
    next(err)
  }
}

export async function hapus(req, res, next) {
  try {
    const ok = await Kuis.hapusKuis(req.params.id, req.guru.id)
    if (!ok) return res.status(404).json({ data: null, pesan: 'Kuis tidak ditemukan' })
    res.json({ data: { id: Number(req.params.id) }, pesan: 'Kuis dihapus' })
  } catch (err) {
    next(err)
  }
}
