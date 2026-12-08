import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as siswaCtrl from '../controllers/siswa.controller.js'

const router = Router()

router.use(authGuru)
router.put('/:id', siswaCtrl.ubah)
router.delete('/:id', siswaCtrl.hapus)

export default router
