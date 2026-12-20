import { Router } from 'express';
import * as soal from '../controllers/soal.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.get('/', tangkap(soal.daftar));
router.post('/', tangkap(soal.buat));
router.get('/:id', tangkap(soal.detail));
router.put('/:id', tangkap(soal.ubah));
router.delete('/:id', tangkap(soal.hapus));

export default router;
