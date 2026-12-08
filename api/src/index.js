import http from 'node:http'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { Server } from 'socket.io'

import authRoutes from './routes/auth.routes.js'
import kuisRoutes from './routes/kuis.routes.js'
import soalRoutes from './routes/soal.routes.js'
import kelasRoutes from './routes/kelas.routes.js'
import siswaRoutes from './routes/siswa.routes.js'
import sesiRoutes from './routes/sesi.routes.js'
import laporanRoutes from './routes/laporan.routes.js'
import mobileRoutes from './routes/mobile.routes.js'
import { errorHandler } from './middleware/errorHandler.js'
import { initRealtime } from './realtime/index.js'

dotenv.config()

const app = express()
const corsOrigin = process.env.CORS_ORIGIN || '*'

app.use(cors({ origin: corsOrigin }))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ data: { status: 'ok' }, pesan: 'DOLAN API berjalan' })
})

app.use('/api/auth', authRoutes)
app.use('/api/kuis', kuisRoutes)
app.use('/api/soal', soalRoutes)
app.use('/api/kelas', kelasRoutes)
app.use('/api/siswa', siswaRoutes)
app.use('/api/sesi', sesiRoutes)
app.use('/api/laporan', laporanRoutes)
app.use('/api/mobile', mobileRoutes)

app.use(errorHandler)

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: corsOrigin },
})

initRealtime(io)

const port = Number(process.env.PORT) || 3000
server.listen(port, () => {
  console.log(`DOLAN API siap di http://localhost:${port}`)
})
