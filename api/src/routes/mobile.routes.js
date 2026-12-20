import { Router } from 'express';
import * as mobile from '../controllers/mobile.controller.js';
import { authSiswa } from '../middleware/authSiswa.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.post('/masuk', tangkap(mobile.masuk));

router.get('/beranda', authSiswa, tangkap(mobile.beranda));
router.post('/sesi/gabung', authSiswa, tangkap(mobile.gabungSesi));
router.post('/sesi/:id/jawab', authSiswa, tangkap(mobile.jawabSesi));
router.get('/sesi/:id/progres', authSiswa, tangkap(mobile.progresSesi));
router.get('/latihan', authSiswa, tangkap(mobile.daftarLatihan));
router.get('/bank-soal', authSiswa, tangkap(mobile.daftarBankSoal));
router.post('/latihan/:kuisId/mulai', authSiswa, tangkap(mobile.mulaiLatihan));
router.post('/latihan/percobaan/:id/jawab', authSiswa, tangkap(mobile.jawabLatihan));
router.get('/latihan/percobaan/:id/hasil', authSiswa, tangkap(mobile.hasilLatihan));
router.get('/peringkat', authSiswa, tangkap(mobile.peringkat));

export default router;
