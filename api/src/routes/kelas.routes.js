import { Router } from 'express';
import * as kelas from '../controllers/kelas.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.get('/', tangkap(kelas.daftar));
router.post('/', tangkap(kelas.buat));
router.put('/:id', tangkap(kelas.ubah));
router.delete('/:id', tangkap(kelas.hapus));
router.get('/:id/siswa', tangkap(kelas.daftarSiswa));
router.post('/:id/siswa', tangkap(kelas.tambahSiswa));
router.post('/:id/acak-tim', tangkap(kelas.acakTim));

export default router;
