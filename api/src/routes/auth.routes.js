import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.post('/login', tangkap(auth.login));
router.get('/saya', authGuru, tangkap(auth.saya));
router.put('/profil', authGuru, tangkap(auth.ubahProfil));
router.put('/kata-sandi', authGuru, tangkap(auth.gantiKataSandi));

export default router;
