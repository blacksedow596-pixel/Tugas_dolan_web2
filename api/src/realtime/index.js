import jwt from 'jsonwebtoken'
import { EVENTS } from './events.js'
import pool from '../config/db.js'

const roomState = new Map()
const NILAI_PETAK_PER_BARIS = [100, 200, 300, 500]

function getOrCreateRoom(kodeRoom) {
  if (!roomState.has(kodeRoom)) {
    roomState.set(kodeRoom, {
      sesiId: null,
      template: 'speed_clash',
      players: new Map(),
      answersByQuestion: new Map(),
      currentIndex: 0,
      questions: [],
    })
  }
  return roomState.get(kodeRoom)
}

function nilaiPetakUntukBaris(baris) {
  const idx = Number(baris)
  return NILAI_PETAK_PER_BARIS[idx] ?? 100
}

async function resolveSesi(state, { sesiId, kodeRoom }) {
  if (state.sesiId) return { id: state.sesiId, template: state.template }
  try {
    const [rows] = sesiId
      ? await pool.query('SELECT id, template FROM sesi WHERE id = ? LIMIT 1', [sesiId])
      : await pool.query('SELECT id, template FROM sesi WHERE kode_room = ? LIMIT 1', [kodeRoom])
    if (rows[0]) {
      state.sesiId = rows[0].id
      state.template = rows[0].template || 'speed_clash'
      return rows[0]
    }
  } catch (err) {
    console.error('[Realtime] Gagal resolve sesi:', err.message)
  }
  return null
}

async function initPetakSawahDb(sesiId) {
  if (!sesiId) return
  try {
    const values = []
    for (let baris = 0; baris < 4; baris += 1) {
      const nilai = nilaiPetakUntukBaris(baris)
      for (let kolom = 0; kolom < 4; kolom += 1) {
        values.push([sesiId, baris, kolom, nilai, null])
      }
    }
    await pool.query(
      'INSERT IGNORE INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik) VALUES ?',
      [values],
    )
  } catch (err) {
    console.error('[Realtime] Gagal inisialisasi petak_sawah:', err.message)
  }
}

export function initRealtime(io) {
  io.on('connection', (socket) => {
    socket.on(EVENTS.ROOM_JOIN, async ({ kodeRoom, token, asHost }) => {
      if (!kodeRoom) return
      socket.join(kodeRoom)
      socket.data.kodeRoom = kodeRoom
      const state = getOrCreateRoom(kodeRoom)
      const sesi = await resolveSesi(state, { kodeRoom })

      if (asHost) {
        socket.data.asHost = true
        return
      }

      try {
        const siswa = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret')
        socket.data.siswa = siswa
        const tim = siswa.tim || 'A'
        state.players.set(siswa.id, {
          siswaId: siswa.id,
          nama: siswa.nama,
          tim,
          poin: 0,
        })

        if (sesi?.id) {
          try {
            await pool.query(
              'INSERT IGNORE INTO peserta_sesi (sesi_id, siswa_id, tim, poin) VALUES (?, ?, ?, 0)',
              [sesi.id, siswa.id, tim],
            )
          } catch (err) {
            console.error('[Realtime] Gagal simpan peserta_sesi:', err.message)
          }
        }

        io.to(kodeRoom).emit(EVENTS.ROOM_PLAYER_JOINED, {
          nama: siswa.nama,
          tim,
        })
      } catch {
        socket.emit('error', { pesan: 'Token siswa tidak valid' })
      }
    })

    socket.on(EVENTS.GAME_START, async ({ sesiId, kodeRoom }) => {
      const room = kodeRoom || socket.data.kodeRoom
      if (!room) return

      const state = getOrCreateRoom(room)
      const sesi = await resolveSesi(state, { sesiId, kodeRoom: room })
      const resolvedSesiId = sesiId || sesi?.id
      if (!resolvedSesiId) return
      state.sesiId = resolvedSesiId

      const [rows] = await pool.query(
        `SELECT s.id, s.tipe, s.teks, s.durasi_detik AS durasiDetik, s.pembahasan
         FROM soal s
         JOIN sesi se ON se.kuis_id = s.kuis_id
         WHERE se.id = ?
         ORDER BY s.id ASC`,
        [resolvedSesiId],
      )

      state.questions = []
      for (const q of rows) {
        const [opsi] = await pool.query(
          'SELECT id, huruf, teks, is_kunci FROM opsi WHERE soal_id = ? ORDER BY huruf ASC',
          [q.id],
        )
        state.questions.push({ ...q, opsi })
      }
      state.currentIndex = 0
      await pool.query("UPDATE sesi SET status = 'berlangsung', mulai_at = NOW() WHERE id = ?", [
        resolvedSesiId,
      ])

      if (state.template === 'rebut_sawah') {
        await initPetakSawahDb(resolvedSesiId)
      }

      const first = state.questions[0]
      if (first) {
        // Aturan keamanan: JANGAN kirim is_kunci sebelum answer:reveal
        io.to(room).emit(EVENTS.QUESTION_SHOW, {
          nomor: 1,
          soalId: first.id,
          tipe: first.tipe,
          teks: first.teks,
          durasiDetik: first.durasiDetik,
          opsi: first.opsi.map(({ id, huruf, teks }) => ({ id, huruf, teks })),
        })
      }
    })

    socket.on(EVENTS.ANSWER_SUBMIT, ({ soalId, opsi, isian, yakin, waktuMs }) => {
      const room = socket.data.kodeRoom
      const siswa = socket.data.siswa
      if (!room || !siswa) return

      const state = getOrCreateRoom(room)
      if (!state.answersByQuestion.has(soalId)) {
        state.answersByQuestion.set(soalId, new Map())
      }
      const qAnswers = state.answersByQuestion.get(soalId)
      const validYakin = ['ragu', 'cukup', 'yakin'].includes(yakin) ? yakin : 'cukup'
      qAnswers.set(siswa.id, {
        opsi: opsi || null,
        isian: isian !== undefined && isian !== null ? String(isian).trim() : null,
        yakin: validYakin,
        waktuMs: Number(waktuMs) || 5000,
        socketId: socket.id,
      })

      io.to(room).emit(EVENTS.ANSWER_COUNT, {
        sudah: qAnswers.size,
        total: Math.max(state.players.size, qAnswers.size),
      })
    })

    socket.on(EVENTS.ANSWER_REVEAL, async ({ soalId }) => {
      const room = socket.data.kodeRoom
      if (!room) return
      const state = getOrCreateRoom(room)
      const q = state.questions.find((item) => item.id === soalId) || state.questions[state.currentIndex]
      if (!q) return

      const kunciOpsi = q.opsi.find((o) => Boolean(o.is_kunci))
      const qAnswers = state.answersByQuestion.get(q.id) || new Map()

      for (const [siswaId, ans] of qAnswers.entries()) {
        const chosenOpsi = ans.opsi ? q.opsi.find((o) => o.huruf === ans.opsi) : null
        const benar =
          q.tipe === 'isian'
            ? Boolean(
                kunciOpsi &&
                  ans.isian &&
                  ans.isian.toLowerCase() === String(kunciOpsi.teks || '').trim().toLowerCase(),
              )
            : Boolean(kunciOpsi && ans.opsi === kunciOpsi.huruf)

        const poin = benar ? Math.max(100, 300 - Math.floor(ans.waktuMs / 100)) : 0
        const player = state.players.get(siswaId)
        if (player) player.poin += poin

        if (state.sesiId) {
          try {
            await pool.query(
              `INSERT INTO jawaban (siswa_id, soal_id, opsi_id, sesi_id, isian, benar, waktu_ms, yakin)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                siswaId,
                q.id,
                chosenOpsi?.id || null,
                state.sesiId,
                q.tipe === 'isian' ? ans.isian : null,
                benar,
                ans.waktuMs,
                ans.yakin || 'cukup',
              ],
            )
            if (player) {
              await pool.query(
                `INSERT INTO peserta_sesi (sesi_id, siswa_id, tim, poin)
                 VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE poin = VALUES(poin)`,
                [state.sesiId, siswaId, player.tim || 'A', player.poin],
              )
            }
          } catch (err) {
            console.error('[Realtime] Gagal simpan jawaban/poin sesi:', err.message)
          }
        }

        io.to(ans.socketId).emit(EVENTS.ANSWER_RESULT, {
          benar,
          poin,
          kunci: q.tipe === 'isian' ? kunciOpsi?.teks || null : kunciOpsi?.huruf || null,
          pembahasan: q.pembahasan,
        })
      }

      const leaderboard = [...state.players.values()]
        .sort((a, b) => b.poin - a.poin)
        .map(({ nama, poin }) => ({ nama, poin }))

      io.to(room).emit(EVENTS.LEADERBOARD_UPDATE, leaderboard)
    })

    socket.on(EVENTS.SAWAH_PICK, async ({ baris, kolom, nilai }) => {
      const room = socket.data.kodeRoom
      const siswa = socket.data.siswa
      if (!room) return

      const state = getOrCreateRoom(room)
      const timPemilik = siswa?.tim || 'A'
      const nilaiPetak = [100, 200, 300, 500].includes(Number(nilai))
        ? Number(nilai)
        : nilaiPetakUntukBaris(baris)

      if (state.sesiId) {
        try {
          await pool.query(
            `INSERT INTO petak_sawah (sesi_id, baris, kolom, nilai, tim_pemilik)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE tim_pemilik = VALUES(tim_pemilik), nilai = VALUES(nilai)`,
            [state.sesiId, Number(baris), Number(kolom), nilaiPetak, timPemilik],
          )
        } catch (err) {
          console.error('[Realtime] Gagal simpan petak_sawah:', err.message)
        }
      }

      io.to(room).emit(EVENTS.SAWAH_UPDATE, {
        petak: { baris, kolom, nilai: nilaiPetak, timPemilik },
        timGiliran: timPemilik,
      })
    })

    socket.on(EVENTS.QUESTION_NEXT, async () => {
      const room = socket.data.kodeRoom
      if (!room) return
      const state = getOrCreateRoom(room)
      state.currentIndex += 1

      if (state.currentIndex >= state.questions.length) {
        if (state.sesiId) {
          try {
            await pool.query(
              "UPDATE sesi SET status = 'selesai', selesai_at = NOW() WHERE id = ?",
              [state.sesiId],
            )
          } catch (err) {
            console.error('[Realtime] Gagal update status selesai sesi:', err.message)
          }
        }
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
        tipe: q.tipe,
        teks: q.teks,
        durasiDetik: q.durasiDetik,
        opsi: q.opsi.map(({ id, huruf, teks }) => ({ id, huruf, teks })),
      })
    })
  })
}
