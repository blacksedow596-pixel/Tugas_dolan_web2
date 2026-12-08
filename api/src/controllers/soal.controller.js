import * as Soal from '../models/soal.model.js'

export async function ambilSemua(req, res, next) {
  try {
    const data = await Soal.daftarSoal(req.guru.id, req.query.kuisId)
    res.json({ data, pesan: 'Daftar soal diambil' })
  } catch (err) {
    next(err)
  }
}

export async function buatSoal(req, res, next) {
  try {
    const { kuisId, teks, opsi } = req.body
    if (!teks || !kuisId) {
      return res.status(400).json({ data: null, pesan: 'Teks soal dan kuis wajib diisi' })
    }
    if (!Array.isArray(opsi) || opsi.filter((o) => Boolean(o.kunci ?? o.is_kunci)).length !== 1) {
      return res.status(400).json({ data: null, pesan: 'Harus ada tepat satu kunci jawaban' })
    }

    const soal = await Soal.simpan(req.body)
    res.status(201).json({ data: soal, pesan: 'Soal tersimpan' })
  } catch (err) {
    next(err)
  }
}

export async function ubahSoal(req, res, next) {
  try {
    const { teks, opsi } = req.body
    if (!teks) {
      return res.status(400).json({ data: null, pesan: 'Teks soal wajib diisi' })
    }
    if (Array.isArray(opsi) && opsi.filter((o) => Boolean(o.kunci ?? o.is_kunci)).length !== 1) {
      return res.status(400).json({ data: null, pesan: 'Harus ada tepat satu kunci jawaban' })
    }

    const soal = await Soal.ubah(req.params.id, req.body)
    if (!soal) return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan' })
    res.json({ data: soal, pesan: 'Soal diperbarui' })
  } catch (err) {
    next(err)
  }
}

export async function hapusSoal(req, res, next) {
  try {
    const ok = await Soal.hapus(req.params.id)
    if (!ok) return res.status(404).json({ data: null, pesan: 'Soal tidak ditemukan' })
    res.json({ data: { id: Number(req.params.id) }, pesan: 'Soal dihapus' })
  } catch (err) {
    next(err)
  }
}
