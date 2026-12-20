import 'dotenv/config';
import app from './app.js';
import { pastikanDatabaseSiap } from '../database/init.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET belum diisi. Salin .env.example menjadi .env lalu isi nilainya.');
  process.exit(1);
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
