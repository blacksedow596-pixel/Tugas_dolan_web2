import express from 'express';
import cors from 'cors';
import { pool } from './config/db.js';
import { ok } from './utils/respon.js';
import { errorHandler, ruteTidakAda } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import kuisRoutes from './routes/kuis.routes.js';
import soalRoutes from './routes/soal.routes.js';
import kelasRoutes from './routes/kelas.routes.js';
import siswaRoutes from './routes/siswa.routes.js';
import sesiRoutes from './routes/sesi.routes.js';
import laporanRoutes from './routes/laporan.routes.js';
import mobileRoutes from './routes/mobile.routes.js';

const app = express();

// CORS: di production hanya origin dari CORS_ORIGIN; saat pengembangan semua origin
// diizinkan agar HP tim mobile di jaringan yang sama bisa memanggil API.
const originDiizinkan = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:2000')
  .split(',')
  .map((o) => o.trim());
app.use(cors({ origin: process.env.NODE_ENV === 'production' ? originDiizinkan : true }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return ok(res, { api: 'ok', database: 'ok' }, 'DOLAN API berjalan');
  } catch (err) {
    return res.status(500).json({
      data: { api: 'ok', database: 'gagal', kode: err.code },
      pesan: `Database tidak terhubung (${err.code || err.message})`,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/kuis', kuisRoutes);
app.use('/api/soal', soalRoutes);
app.use('/api/kelas', kelasRoutes);
app.use('/api/siswa', siswaRoutes);
app.use('/api/sesi', sesiRoutes);
app.use('/api/laporan', laporanRoutes);
app.use('/api/mobile', mobileRoutes);

app.use(ruteTidakAda);
app.use(errorHandler);

export default app;
