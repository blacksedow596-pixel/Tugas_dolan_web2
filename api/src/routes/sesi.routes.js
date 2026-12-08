import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as sesiCtrl from '../controllers/sesi.controller.js'

const router = Router()

router.use(authGuru)
router.get('/', sesiCtrl.ambilSemua)
router.post('/', sesiCtrl.buat)
router.put('/:id', sesiCtrl.ubah)
router.delete('/:id', sesiCtrl.hapus)

export default router
