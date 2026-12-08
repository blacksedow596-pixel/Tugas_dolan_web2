import { Router } from 'express'
import { authGuru } from '../middleware/authGuru.js'
import * as authCtrl from '../controllers/auth.controller.js'

const router = Router()

router.post('/login', authCtrl.login)
router.post('/pairing', authGuru, authCtrl.pairing)

export default router
