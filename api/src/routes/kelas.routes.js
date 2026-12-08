import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as kelasCtrl from '../controllers/kelas.controller.js'
import * as siswaCtrl from '../controllers/siswa.controller.js'

const router = Router()

router.use(authGuru)
router.get('/', kelasCtrl.ambilSemua)
router.post('/', kelasCtrl.buat)
router.put('/:id', kelasCtrl.ubah)
router.delete('/:id', kelasCtrl.hapus)
router.get('/:id/siswa', siswaCtrl.ambilPerKelas)
router.post('/:id/siswa', siswaCtrl.tambah)

export default router
