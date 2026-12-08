import * as Siswa from '../models/siswa.model.js'

export async function ambilPerKelas(req, res, next) {
  try {
    const data = await Siswa.daftarSiswaKelas(req.params.id)
    res.json({ data, pesan: 'Daftar siswa diambil' })
  } catch (err) {
    next(err)
  }
}

export async function tambah(req, res, next) {
  try {
    const { nama, nis, timDefault } = req.body
    if (!nama || !nis) {
      return res.status(400).json({ data: null, pesan: 'Nama dan NIS siswa wajib diisi' })
    }
    const data = await Siswa.tambahSiswa({ kelasId: req.params.id, nama, nis, timDefault })
    res.status(201).json({ data, pesan: 'Siswa ditambahkan' })
  } catch (err) {
    next(err)
  }
}

export async function ubah(req, res, next) {
  try {
    const data = await Siswa.ubahSiswa(req.params.id, req.body)
    if (!data) return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan' })
    res.json({ data, pesan: 'Data siswa diperbarui' })
  } catch (err) {
    next(err)
  }
}

export async function hapus(req, res, next) {
  try {
    const ok = await Siswa.hapusSiswa(req.params.id)
    if (!ok) return res.status(404).json({ data: null, pesan: 'Siswa tidak ditemukan' })
    res.json({ data: { id: Number(req.params.id) }, pesan: 'Siswa dihapus' })
  } catch (err) {
    next(err)
  }
}
