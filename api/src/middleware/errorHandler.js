import { gagal } from '../utils/respon.js';
import { GalatHttp } from '../utils/GalatHttp.js';

// Dipasang paling akhir di app.js. Semua error dari controller berakhir di sini.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof GalatHttp) {
    return gagal(res, err.message, err.kode);
  }
  if (err.type === 'entity.parse.failed') {
    return gagal(res, 'Body request bukan JSON yang valid', 400);
  }
  if (err.code === 'ER_DUP_ENTRY') {
    return gagal(res, 'Data yang sama sudah ada', 409);
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return gagal(res, 'Data masih dipakai oleh data lain', 409);
  }
  console.error(err);
  return gagal(res, 'Terjadi kesalahan di server', 500);
}

export function ruteTidakAda(req, res) {
  return gagal(res, `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`, 404);
}
