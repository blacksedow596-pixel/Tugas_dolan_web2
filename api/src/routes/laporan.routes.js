import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as laporanCtrl from '../controllers/laporan.controller.js'

const router = Router()

router.use(authGuru)
router.get('/kelas/:id', laporanCtrl.rekapKelas)

export default router
