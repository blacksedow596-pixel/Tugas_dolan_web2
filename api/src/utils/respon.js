// Semua respons API memakai format { data, pesan }.

export function ok(res, data, pesan = 'OK', kode = 200) {
  return res.status(kode).json({ data, pesan });
}

export function gagal(res, pesan, kode = 400) {
  return res.status(kode).json({ data: null, pesan });
}
