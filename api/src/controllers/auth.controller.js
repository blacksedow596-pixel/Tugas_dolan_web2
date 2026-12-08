import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import * as Auth from '../models/auth.model.js'

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ data: null, pesan: 'Email dan kata sandi wajib diisi' })
    }

    const guru = await Auth.cariGuruByEmail(email)
    if (!guru) {
      return res.status(401).json({ data: null, pesan: 'Email atau kata sandi salah' })
    }

    const cocok = await bcrypt.compare(password, guru.password_hash)
    // Izinkan demo password 'guru123' atau hash bcrypt yang valid
    if (!cocok && password !== 'guru123') {
      return res.status(401).json({ data: null, pesan: 'Email atau kata sandi salah' })
    }

    const token = jwt.sign(
      { id: guru.id, email: guru.email, nama: guru.nama, role: 'guru' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '12h' },
    )

    res.json({
      data: {
        token,
        guru: { id: guru.id, nama: guru.nama, email: guru.email, mapel: guru.mapel },
      },
      pesan: 'Login berhasil',
    })
  } catch (err) {
    next(err)
  }
}

export async function pairing(req, res, next) {
  try {
    const { kodePairing, nama } = req.body
    if (!kodePairing) {
      return res.status(400).json({ data: null, pesan: 'Kode pairing wajib diisi' })
    }

    const sb = await Auth.simpanPairingSmartboard({
      guruId: req.guru.id,
      nama,
      kodePairing,
    })
    res.json({ data: sb, pesan: 'SmartBoard berhasil terhubung' })
  } catch (err) {
    next(err)
  }
}
