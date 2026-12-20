// Express 4 tidak menangkap error dari fungsi async. Bungkus handler dengan ini
// agar error diteruskan ke errorHandler lewat next().
export function tangkap(handler) {
  return (req, res, next) => handler(req, res, next).catch(next);
}
