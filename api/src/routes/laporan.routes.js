import { Router } from 'express';
import * as laporan from '../controllers/laporan.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.get('/kelas/:id', tangkap(laporan.kelas));

export default router;
