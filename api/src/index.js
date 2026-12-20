import 'dotenv/config';
import app from './app.js';
import { pastikanDatabaseSiap } from '../database/init.js';

if (!process.env.JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    console.error('JWT_SECRET belum diisi. Salin .env.example menjadi .env lalu isi nilainya.');
    process.exit(1);
  }
  process.env.JWT_SECRET = 'dolan-dev-secret-lokal';
  console.warn('Peringatan: .env / JWT_SECRET belum disetel, memakai secret default development.');
}

const port = Number(process.env.PORT || 3000);

try {
  await pastikanDatabaseSiap();
} catch (err) {
  console.error('Peringatan inisialisasi database:', err.code || '', err.message);
}

app.listen(port, () => {
  console.log(`DOLAN API berjalan di http://localhost:${port}/api/health`);
});
