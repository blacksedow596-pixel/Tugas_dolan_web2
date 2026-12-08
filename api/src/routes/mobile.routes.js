import { Router } from 'express'
import { authSiswa } from '../middleware/authSiswa.js'
import * as mobileCtrl from '../controllers/mobile.controller.js'

const router = Router()

router.post('/masuk', mobileCtrl.masuk)
router.get('/beranda', authSiswa, mobileCtrl.beranda)
router.post('/sesi/gabung', authSiswa, mobileCtrl.gabungSesi)
router.get('/latihan', authSiswa, mobileCtrl.daftarLatihan)
router.post('/latihan/:kuisId/mulai', authSiswa, mobileCtrl.mulaiLatihan)
router.post('/latihan/percobaan/:id/jawab', authSiswa, mobileCtrl.jawabLatihan)
router.get('/latihan/percobaan/:id/hasil', authSiswa, mobileCtrl.hasilLatihan)
router.get('/peringkat', authSiswa, mobileCtrl.peringkat)

export default router
