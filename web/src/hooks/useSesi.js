import { useState, useCallback } from 'react'
import { INITIAL_SESSIONS } from '../data/sessionsData'

export function useSesi() {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS)

  const saveSession = useCallback((session) => {
    setSessions((current) => {
      const exists = current.some((item) => item.id === session.id)
      return exists
        ? current.map((item) => (item.id === session.id ? session : item))
        : [session, ...current]
    })
  }, [])

  const deleteSession = useCallback((id) => {
    setSessions((current) => current.filter((item) => item.id !== id))
  }, [])

  return { sessions, setSessions, saveSession, deleteSession }
}
