import { Router } from 'express';
import * as siswa from '../controllers/siswa.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.put('/:id', tangkap(siswa.ubah));
router.delete('/:id', tangkap(siswa.hapus));

export default router;
