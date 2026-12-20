import { GalatHttp } from './GalatHttp.js';

// Pastikan data ada (404) dan milik guru yang sedang login (403).
export function pastikanMilik(data, guruId, nama) {
  if (!data) {
    throw new GalatHttp(404, `${nama} tidak ditemukan`);
  }
  if (data.guruId !== guruId) {
    throw new GalatHttp(403, `${nama} ini bukan milik Anda`);
  }
  return data;
}
