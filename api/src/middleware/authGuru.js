import jwt from 'jsonwebtoken';
import { gagal } from '../utils/respon.js';

// Endpoint 🔒: butuh header "Authorization: Bearer <token guru>".
export function authGuru(req, res, next) {
  const header = req.headers.authorization || '';
  const [jenis, token] = header.split(' ');
  if (jenis !== 'Bearer' || !token) {
    return gagal(res, 'Silakan login terlebih dahulu', 401);
  }
  try {
    const isi = jwt.verify(token, process.env.JWT_SECRET);
    if (isi.peran !== 'guru') {
      return gagal(res, 'Token ini bukan token guru', 401);
    }
    req.guru = { id: isi.id };
    next();
  } catch {
    return gagal(res, 'Sesi login tidak valid atau kedaluwarsa, silakan login ulang', 401);
  }
}
