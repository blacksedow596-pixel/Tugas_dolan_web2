import jwt from 'jsonwebtoken'
import * as Mobile from '../models/mobile.model.js'

export async function masuk(req, res, next) {
  try {
    const { kodeKelas, nis } = req.body
    if (!kodeKelas || !nis) {
      return res.status(400).json({ data: null, pesan: 'Kode kelas dan NIS wajib diisi' })
    }

    const siswa = await Mobile.masukSiswa(kodeKelas, nis)
    if (!siswa) {
      return res.status(404).json({ data: null, pesan: 'Kode kelas atau NIS tidak ditemukan' })
    }

    const token = jwt.sign(
      { id: siswa.id, nama: siswa.nama, kelasId: siswa.kelas_id, tim: siswa.tim, role: 'siswa' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '24h' },
    )

    res.json({
      data: {
        token,
        siswa: { id: siswa.id, nama: siswa.nama, kelas: siswa.kelas, tim: siswa.tim },
      },
      pesan: 'Berhasil masuk',
    })
  } catch (err) {
    next(err)
  }
}

export async function beranda(req, res, next) {
  try {
    const data = await Mobile.berandaSiswa(req.siswa.id, req.siswa.kelasId)
    res.json({ data, pesan: 'Data beranda siswa diambil' })
  } catch (err) {
    next(err)
  }
}

export async function gabungSesi(req, res, next) {
  try {
    const { kodeRoom } = req.body
    if (!kodeRoom) {
      return res.status(400).json({ data: null, pesan: 'Kode room wajib diisi' })
    }
    const sesi = await Mobile.gabungSesi(kodeRoom, req.siswa.id, req.siswa.tim)
    if (!sesi) {
      return res.status(404).json({ data: null, pesan: 'Kode room tidak ditemukan' })
    }
    res.json({ data: sesi, pesan: 'Berhasil bergabung ke sesi' })
  } catch (err) {
    next(err)
  }
}

export async function daftarLatihan(_req, res, next) {
  try {
    const data = await Mobile.daftarLatihanKelas()
    res.json({ data, pesan: 'Daftar latihan diambil' })
  } catch (err) {
    next(err)
  }
}

export async function mulaiLatihan(req, res, next) {
  try {
    const data = await Mobile.mulaiLatihan(req.siswa.id, req.params.kuisId)
    res.status(201).json({ data, pesan: 'Percobaan latihan dimulai' })
  } catch (err) {
    next(err)
  }
}

export async function jawabLatihan(req, res, next) {
  try {
    const { soalId, opsiId, isian, yakin, waktuMs } = req.body
    if (!soalId || (!opsiId && (isian === undefined || isian === null || String(isian).trim() === ''))) {
      return res.status(400).json({ data: null, pesan: 'Soal dan jawaban wajib diisi' })
    }
    const data = await Mobile.jawabLatihan({
      percobaanId: req.params.id,
      siswaId: req.siswa.id,
      soalId,
      opsiId: opsiId || null,
      isian: isian ?? null,
      yakin,
      waktuMs,
    })
    if (!data) return res.status(404).json({ data: null, pesan: 'Soal atau opsi jawaban tidak valid' })
    res.json({ data, pesan: 'Jawaban tercatat' })
  } catch (err) {
    next(err)
  }
}

export async function hasilLatihan(req, res, next) {
  try {
    const data = await Mobile.hasilLatihan(req.params.id, req.siswa.id)
    if (!data) return res.status(404).json({ data: null, pesan: 'Percobaan latihan tidak ditemukan' })
    res.json({ data, pesan: 'Hasil latihan diambil' })
  } catch (err) {
    next(err)
  }
}

export async function peringkat(req, res, next) {
  try {
    const data = await Mobile.peringkatKelas(req.siswa.kelasId)
    res.json({ data, pesan: 'Peringkat kelas diambil' })
  } catch (err) {
    next(err)
  }
}
