import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as kuisCtrl from '../controllers/kuis.controller.js'

const router = Router()

router.use(authGuru)
router.get('/', kuisCtrl.ambilSemua)
router.post('/', kuisCtrl.buat)
router.get('/:id', kuisCtrl.ambilDetail)
router.put('/:id', kuisCtrl.ubah)
router.delete('/:id', kuisCtrl.hapus)

export default router
