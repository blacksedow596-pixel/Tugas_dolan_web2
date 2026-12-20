import { Router } from 'express';
import * as dashboard from '../controllers/dashboard.controller.js';
import { authGuru } from '../middleware/authGuru.js';
import { tangkap } from '../utils/tangkap.js';

const router = Router();

router.use(authGuru);
router.get('/', tangkap(dashboard.ringkasan));

export default router;
