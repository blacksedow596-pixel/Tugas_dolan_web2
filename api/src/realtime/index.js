import jwt from 'jsonwebtoken'
import { EVENTS } from './events.js'
import pool from '../config/db.js'

const roomState = new Map()

function getOrCreateRoom(kodeRoom) {
  if (!roomState.has(kodeRoom)) {
    roomState.set(kodeRoom, {
      players: new Map(),
      answersByQuestion: new Map(),
      currentIndex: 0,
      questions: [],
    })
  }
  return roomState.get(kodeRoom)
}

export function initRealtime(io) {
  io.on('connection', (socket) => {
    socket.on(EVENTS.ROOM_JOIN, async ({ kodeRoom, token, asHost }) => {
      if (!kodeRoom) return
      socket.join(kodeRoom)
      socket.data.kodeRoom = kodeRoom

      if (asHost) {
        socket.data.asHost = true
        return
      }

      try {
        const siswa = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret')
        socket.data.siswa = siswa
        const state = getOrCreateRoom(kodeRoom)
        state.players.set(siswa.id, {
          siswaId: siswa.id,
          nama: siswa.nama,
          tim: siswa.tim || 'A',
          poin: 0,
        })

        io.to(kodeRoom).emit(EVENTS.ROOM_PLAYER_JOINED, {
          nama: siswa.nama,
          tim: siswa.tim || 'A',
        })
      } catch {
        socket.emit('error', { pesan: 'Token siswa tidak valid' })
      }
    })

    socket.on(EVENTS.GAME_START, async ({ sesiId, kodeRoom }) => {
      const room = kodeRoom || socket.data.kodeRoom
      if (!room) return

      const [rows] = await pool.query(
        `SELECT s.id, s.teks, s.durasi_detik AS durasiDetik, s.pembahasan
         FROM soal s
         JOIN sesi se ON se.kuis_id = s.kuis_id
         WHERE se.id = ?
         ORDER BY s.id ASC`,
        [sesiId],
      )

      const state = getOrCreateRoom(room)
      state.questions = []
      for (const q of rows) {
        const [opsi] = await pool.query(
          'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
          [q.id],
        )
        state.questions.push({ ...q, opsi })
      }
      state.currentIndex = 0
      await pool.query("UPDATE sesi SET status = 'berlangsung', mulai_at = NOW() WHERE id = ?", [sesiId])

      const first = state.questions[0]
      if (first) {
        // Aturan keamanan: JANGAN kirim is_kunci sebelum answer:reveal
        io.to(room).emit(EVENTS.QUESTION_SHOW, {
          nomor: 1,
          soalId: first.id,
          teks: first.teks,
          durasiDetik: first.durasiDetik,
          opsi: first.opsi.map(({ id, huruf, teks }) => ({ id, huruf, teks })),
        })
      }
    })

    socket.on(EVENTS.ANSWER_SUBMIT, ({ soalId, opsi, waktuMs }) => {
      const room = socket.data.kodeRoom
      const siswa = socket.data.siswa
      if (!room || !siswa) return

      const state = getOrCreateRoom(room)
      if (!state.answersByQuestion.has(soalId)) {
        state.answersByQuestion.set(soalId, new Map())
      }
      const qAnswers = state.answersByQuestion.get(soalId)
      qAnswers.set(siswa.id, { opsi, waktuMs: Number(waktuMs) || 5000, socketId: socket.id })

      io.to(room).emit(EVENTS.ANSWER_COUNT, {
        sudah: qAnswers.size,
        total: Math.max(state.players.size, qAnswers.size),
      })
    })

    socket.on(EVENTS.ANSWER_REVEAL, ({ soalId }) => {
      const room = socket.data.kodeRoom
      if (!room) return
      const state = getOrCreateRoom(room)
      const q = state.questions.find((item) => item.id === soalId) || state.questions[state.currentIndex]
      if (!q) return

      const kunciOpsi = q.opsi.find((o) => Boolean(o.is_kunci))
      const qAnswers = state.answersByQuestion.get(q.id) || new Map()

      for (const [siswaId, ans] of qAnswers.entries()) {
        const benar = kunciOpsi && ans.opsi === kunciOpsi.huruf
        const poin = benar ? Math.max(100, 300 - Math.floor(ans.waktuMs / 100)) : 0
        const player = state.players.get(siswaId)
        if (player) player.poin += poin

        io.to(ans.socketId).emit(EVENTS.ANSWER_RESULT, {
          benar,
          poin,
          kunci: kunciOpsi?.huruf || null,
          pembahasan: q.pembahasan,
        })
      }

      const leaderboard = [...state.players.values()]
        .sort((a, b) => b.poin - a.poin)
        .map(({ nama, poin }) => ({ nama, poin }))

      io.to(room).emit(EVENTS.LEADERBOARD_UPDATE, leaderboard)
    })

    socket.on(EVENTS.SAWAH_PICK, ({ baris, kolom }) => {
      const room = socket.data.kodeRoom
      const siswa = socket.data.siswa
      if (!room) return
      io.to(room).emit(EVENTS.SAWAH_UPDATE, {
        petak: { baris, kolom, timPemilik: siswa?.tim || 'A' },
        timGiliran: siswa?.tim || 'A',
      })
    })

    socket.on(EVENTS.QUESTION_NEXT, () => {
      const room = socket.data.kodeRoom
      if (!room) return
      const state = getOrCreateRoom(room)
      state.currentIndex += 1

      if (state.currentIndex >= state.questions.length) {
        const leaderboard = [...state.players.values()].sort((a, b) => b.poin - a.poin)
        io.to(room).emit(EVENTS.GAME_END, {
          juara: leaderboard[0]?.nama || 'Belum ada',
          skorAkhir: leaderboard,
        })
        return
      }

      const q = state.questions[state.currentIndex]
      io.to(room).emit(EVENTS.QUESTION_SHOW, {
        nomor: state.currentIndex + 1,
        soalId: q.id,
        teks: q.teks,
        durasiDetik: q.durasiDetik,
        opsi: q.opsi.map(({ id, huruf, teks }) => ({ id, huruf, teks })),
      })
    })
  })
}
