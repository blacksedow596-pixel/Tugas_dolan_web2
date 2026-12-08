import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as soalCtrl from '../controllers/soal.controller.js'

const router = Router()

router.use(authGuru)
router.get('/', soalCtrl.ambilSemua)
router.post('/', soalCtrl.buatSoal)
router.put('/:id', soalCtrl.ubahSoal)
router.delete('/:id', soalCtrl.hapusSoal)

export default router
