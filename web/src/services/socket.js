import { io } from 'socket.io-client'
import { PAKAI_DUMMY } from './api'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

// Nama event Socket.io sesuai kontrak docs/EVENTS.md & api/src/realtime/events.js
export const SOCKET_EVENTS = {
  ROOM_JOIN: 'room:join',
  ROOM_PLAYER_JOINED: 'room:player-joined',
  GAME_START: 'game:start',
  QUESTION_SHOW: 'question:show',
  ANSWER_SUBMIT: 'answer:submit',
  ANSWER_COUNT: 'answer:count',
  ANSWER_REVEAL: 'answer:reveal',
  ANSWER_RESULT: 'answer:result',
  LEADERBOARD_UPDATE: 'leaderboard:update',
  SAWAH_PICK: 'sawah:pick',
  SAWAH_UPDATE: 'sawah:update',
  QUESTION_NEXT: 'question:next',
  GAME_END: 'game:end',
}

export function createArenaChannel(onEvent) {
  if (PAKAI_DUMMY) {
    const listeners = new Map()
    return {
      emit(event, payload) {
        if (onEvent) onEvent(event, payload)
      },
      on(event, handler) {
        listeners.set(event, handler)
      },
      off(event) {
        listeners.delete(event)
      },
      disconnect() {
        listeners.clear()
      },
    }
  }

  const socket = io(BASE, { autoConnect: true })
  return {
    emit(event, payload) {
      socket.emit(event, payload)
    },
    on(event, handler) {
      socket.on(event, handler)
    },
    off(event, handler) {
      socket.off(event, handler)
    },
    disconnect() {
      socket.disconnect()
    },
  }
}
