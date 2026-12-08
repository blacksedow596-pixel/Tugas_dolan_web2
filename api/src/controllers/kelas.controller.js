import * as Kelas from '../models/kelas.model.js'

export async function ambilSemua(req, res, next) {
  try {
    const data = await Kelas.daftarKelas(req.guru.id)
    res.json({ data, pesan: 'Daftar kelas diambil' })
  } catch (err) {
    next(err)
  }
}

export async function buat(req, res, next) {
  try {
    const { nama, tahunAjaran } = req.body
    if (!nama) return res.status(400).json({ data: null, pesan: 'Nama kelas wajib diisi' })
    const data = await Kelas.buatKelas({ guruId: req.guru.id, nama, tahunAjaran })
    res.status(201).json({ data, pesan: 'Kelas berhasil dibuat' })
  } catch (err) {
    next(err)
  }
}

export async function ubah(req, res, next) {
  try {
    const data = await Kelas.ubahKelas(req.params.id, req.guru.id, req.body)
    if (!data) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' })
    res.json({ data, pesan: 'Kelas diperbarui' })
  } catch (err) {
    next(err)
  }
}

export async function hapus(req, res, next) {
  try {
    const ok = await Kelas.hapusKelas(req.params.id, req.guru.id)
    if (!ok) return res.status(404).json({ data: null, pesan: 'Kelas tidak ditemukan' })
    res.json({ data: { id: Number(req.params.id) }, pesan: 'Kelas dihapus' })
  } catch (err) {
    next(err)
  }
}
