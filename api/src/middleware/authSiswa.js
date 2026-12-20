import jwt from 'jsonwebtoken';
import { gagal } from '../utils/respon.js';

// Endpoint 🔑: butuh header "Authorization: Bearer <token siswa>".
export function authSiswa(req, res, next) {
  const header = req.headers.authorization || '';
  const [jenis, token] = header.split(' ');
  if (jenis !== 'Bearer' || !token) {
    return gagal(res, 'Silakan masuk terlebih dahulu', 401);
  }
  try {
    const isi = jwt.verify(token, process.env.JWT_SECRET);
    if (isi.peran !== 'siswa') {
      return gagal(res, 'Token ini bukan token siswa', 401);
    }
    req.siswa = { id: isi.id, kelasId: isi.kelasId };
    next();
  } catch {
    return gagal(res, 'Sesi masuk tidak valid atau kedaluwarsa, silakan masuk ulang', 401);
  }
}
