import { Router } from 'express';
import * as sesi from '../controllers/sesi.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.get('/', tangkap(sesi.daftar));
router.post('/', tangkap(sesi.buat));
router.get('/:id', tangkap(sesi.detail));
router.get('/:id/soal', tangkap(sesi.soal));
router.get('/:id/progres', tangkap(sesi.progres));
router.put('/:id/progres', tangkap(sesi.ubahProgres));
router.get('/:id/statistik', tangkap(sesi.statistik));
router.get('/:id/petak', tangkap(sesi.petak));
router.put('/:id/petak/:petakId', tangkap(sesi.klaimPetak));
router.put('/:id', tangkap(sesi.ubah));
router.patch('/:id/arsip', tangkap(sesi.arsip));
router.post('/:id/duplikat', tangkap(sesi.duplikat));
router.delete('/:id', tangkap(sesi.hapus));

export default router;
