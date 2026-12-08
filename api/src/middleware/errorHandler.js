export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500
  const pesan = err.message || 'Terjadi kesalahan pada server'
  res.status(status).json({ data: null, pesan })
}
