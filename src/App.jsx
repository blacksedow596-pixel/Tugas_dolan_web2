import React, { useState, useEffect, useCallback } from 'react'
import { Menu, X, CheckCircle2 } from 'lucide-react'
import Sidebar from './components/Sidebar'
import DashboardPage from './pages/DashboardPage'
import KuisFormPage from './pages/KuisFormPage'
import TambahSoalPage from './pages/TambahSoalPage'
import BuatSesiPage from './pages/BuatSesiPage'
import SmartBoardView from './pages/SmartBoardView'
import QuizLobbyPage from './pages/QuizLobbyPage'
import QuizGamePage from './pages/QuizGamePage'
import SesiGamePage from './pages/SesiGamePage'
import LaporanPage from './pages/LaporanPage'
import PengaturanPage from './pages/PengaturanPage'
import './pages/StudentQuiz.css'
import {
  BerandaPage,
  KelasPage,
} from './pages/ExtraPages'
import { INITIAL_QUESTIONS, GAME_TEMPLATES } from './data/questionsData'
import { INITIAL_SESSIONS } from './data/sessionsData'
import {
  APP_SETTINGS_STORAGE_KEY,
  loadAppSettings,
} from './data/appSettings'

const STORAGE_KEY = 'asalink_arena_questions_v1'
const QUIZZES_STORAGE_KEY = 'asalink_arena_quizzes_v1'
const SESSIONS_STORAGE_KEY = 'asalink_arena_sessions_v1'

export default function App() {
  const [questions, setQuestions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_QUESTIONS
  })
  const [quizzes, setQuizzes] = useState(() => {
    try {
      const saved = localStorage.getItem(QUIZZES_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return GAME_TEMPLATES
  })
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSIONS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_SESSIONS
  })
  const [appSettings, setAppSettings] = useState(loadAppSettings)

  const [activePage, setActivePage] = useState('dashboard')
  const [smartboardScreen, setSmartboardScreen] = useState('host')
  const [selectedQuizId, setSelectedQuizId] = useState(() => quizzes[0]?.id || '')
  const [studentQuizId, setStudentQuizId] = useState(null)
  const [activeSession, setActiveSession] = useState(null)
  const [selectedSessionId, setSelectedSessionId] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current))
    }, 3200)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(questions))
    } catch {
      // ignore storage errors
    }
  }, [questions])

  useEffect(() => {
    try {
      localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(quizzes))
    } catch {
      // ignore storage errors
    }
  }, [quizzes])

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions))
    } catch {
      // ignore storage errors
    }
  }, [sessions])

  useEffect(() => {
    try {
      localStorage.setItem(APP_SETTINGS_STORAGE_KEY, JSON.stringify(appSettings))
    } catch {
      showToast('Pengaturan tidak dapat disimpan di browser ini.')
    }
  }, [appSettings, showToast])

  useEffect(() => {
    const timeoutMinutes = Number(appSettings.security.inactivityMinutes)
    if (activePage !== 'smartboard' || !Number.isFinite(timeoutMinutes) || timeoutMinutes <= 0) return

    let timeout
    const resetTimeout = () => {
      window.clearTimeout(timeout)
      timeout = window.setTimeout(() => {
        setActivePage('dashboard')
        showToast('SmartBoard ditutup karena tidak aktif.')
      }, timeoutMinutes * 60 * 1000)
    }
    const activityEvents = ['pointerdown', 'keydown', 'mousemove', 'touchstart']
    activityEvents.forEach((event) => window.addEventListener(event, resetTimeout))
    resetTimeout()
    return () => {
      window.clearTimeout(timeout)
      activityEvents.forEach((event) => window.removeEventListener(event, resetTimeout))
    }
  }, [activePage, appSettings.security.inactivityMinutes, showToast])

  useEffect(() => {
    if (
      !appSettings.security.sessionReminder ||
      !('Notification' in window) ||
      Notification.permission !== 'granted'
    ) return

    let notifiedIds = new Set()
    try {
      notifiedIds = new Set(JSON.parse(sessionStorage.getItem('asalink_session_reminders_v1') || '[]'))
    } catch {
      notifiedIds = new Set()
    }
    const checkScheduledSessions = () => {
      const now = Date.now()
      sessions.forEach((session) => {
        if (session.status !== 'scheduled' || !session.jadwal || notifiedIds.has(session.id)) return
        const scheduledAt = new Date(session.jadwal).getTime()
        const timeUntilStart = scheduledAt - now
        if (timeUntilStart > 0 && timeUntilStart <= 10 * 60 * 1000) {
          try {
            new Notification(`Sesi segera dimulai: ${session.nama}`, {
              body: `${session.kelas} · mulai dalam 10 menit`,
            })
            notifiedIds.add(session.id)
            sessionStorage.setItem('asalink_session_reminders_v1', JSON.stringify([...notifiedIds]))
          } catch {
            showToast('Notifikasi pengingat sesi gagal ditampilkan.')
          }
        }
      })
    }
    checkScheduledSessions()
    const interval = window.setInterval(checkScheduledSessions, 30 * 1000)
    return () => window.clearInterval(interval)
  }, [appSettings.security.sessionReminder, sessions, showToast])

  const handleNavigate = (pageId) => {
    if (pageId === 'smartboard-login') {
      setSmartboardScreen('login')
      setActivePage('smartboard')
      return
    }
    setActivePage(pageId)
  }

  const handleAddQuestion = (newQ) => {
    setQuestions((prev) => [newQ, ...prev])
    const tpl = quizzes.find((t) => t.id === newQ.quizId)
    showToast(`Soal baru ditambahkan ke ${tpl ? tpl.name : 'bank soal'}!`)
  }

  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id))
    showToast('Soal dihapus dari daftar.')
  }

  const handleResetBank = () => {
    const resetQuestions = INITIAL_QUESTIONS.filter((question) =>
      quizzes.some((quiz) => quiz.id === question.quizId),
    )
    setQuestions(resetQuestions)
    showToast(`Bank soal dikembalikan ke ${resetQuestions.length} soal awal.`)
  }

  const handleSelectQuizForSession = (quizId) => {
    setSelectedQuizId(quizId)
    setSelectedSessionId(null)
    setActivePage('buat-sesi-form')
  }

  const handleSaveQuiz = (quiz) => {
    const existing = quizzes.some((item) => item.id === quiz.id)
    setQuizzes((current) =>
      existing
        ? current.map((item) => (item.id === quiz.id ? quiz : item))
        : [...current, quiz],
    )
    setSelectedQuizId(quiz.id)
    setActivePage('dashboard')
    showToast(existing ? `Kuis ${quiz.name} diperbarui.` : `Kuis ${quiz.name} berhasil dibuat.`)
  }

  const handleEditQuiz = (quizId) => {
    setSelectedQuizId(quizId)
    setActivePage('edit-kuis')
  }

  const handleDeleteQuiz = (quizId) => {
    const quiz = quizzes.find((item) => item.id === quizId)
    if (!quiz) return

    setQuizzes((current) => current.filter((item) => item.id !== quizId))
    setQuestions((current) => current.filter((question) => question.quizId !== quizId))
    setSessions((current) => current.filter((session) => session.quizId !== quizId))
    if (selectedQuizId === quizId) {
      setSelectedQuizId(quizzes.find((item) => item.id !== quizId)?.id || '')
    }
    setActivePage('dashboard')
    showToast(`Kuis ${quiz.name} dan soal-soalnya dihapus.`)
  }

  const handleAddQuestionForQuiz = (quizId) => {
    setSelectedQuizId(quizId)
    setActivePage('tambah-soal')
  }

  const handleStartStudentQuiz = (quizId) => {
    setStudentQuizId(quizId)
    setActivePage('ruang-kuis-game')
  }

  const handleSaveSession = (session, launch) => {
    setSessions((current) => {
      const exists = current.some((item) => item.id === session.id)
      return exists
        ? current.map((item) => (item.id === session.id ? session : item))
        : [session, ...current]
    })
    setSelectedSessionId(null)
    if (launch) {
      handleStartSession(session)
      return
    }
    setActivePage('buat-sesi')
    showToast(`Sesi ${session.nama} berhasil disimpan.`)
  }

  const handleStartSession = (session) => {
    const template = quizzes.find((quiz) => quiz.id === session.quizId)
    if (!template) {
      showToast('Kuis untuk sesi ini tidak ditemukan. Edit sesi dan pilih kuis yang tersedia.')
      return
    }
    const questionsById = (session.questionIds || [])
      .map((questionId) => questions.find((question) => question.id === questionId))
      .filter(Boolean)
    const sessionQuestions = questionsById.length
      ? questionsById
      : questions.filter((question) => question.quizId === session.quizId).slice(0, session.jumlahSoal)
    if (!sessionQuestions.length) {
      showToast('Kuis ini belum memiliki soal. Tambahkan soal sebelum memulai sesi.')
      return
    }

    setSessions((current) =>
      current.map((item) => (item.id === session.id ? { ...item, status: 'ongoing' } : item)),
    )
    setActiveSession({
      sessionId: session.id,
      kelas: session.kelas,
      bab: session.bab,
      jumlahSoal: sessionQuestions.length,
      template,
      mode: session.mode,
      questions: sessionQuestions,
    })
    setSmartboardScreen('host')
    setActivePage('smartboard')
  }

  const handleEditSession = (sessionId) => {
    const session = sessions.find((item) => item.id === sessionId)
    if (!session) return
    setSelectedSessionId(sessionId)
    setSelectedQuizId(session.quizId)
    setActivePage('edit-sesi-form')
  }

  const handleDuplicateSession = (session) => {
    const duplicate = {
      ...session,
      id: `session-${Date.now()}`,
      nama: `${session.nama} (Salinan)`,
      jadwal: '',
      status: 'draft',
    }
    setSessions((current) => [duplicate, ...current])
    showToast(`Sesi ${duplicate.nama} dibuat sebagai draf.`)
  }

  const handleDeleteSession = (sessionId) => {
    setSessions((current) => current.filter((session) => session.id !== sessionId))
    showToast('Sesi berhasil dihapus.')
  }

  const handleCompleteSession = (sessionId) => {
    if (!sessionId) return
    setSessions((current) =>
      current.map((session) =>
        session.id === sessionId ? { ...session, status: 'completed' } : session,
      ),
    )
  }

  if (activePage === 'smartboard') {
    return (
      <>
        <SmartBoardView
          questions={questions}
          quizzes={quizzes}
          preferences={appSettings.game}
          initialScreen={smartboardScreen}
          sessionConfig={activeSession}
          onSelectSession={(cfg) => setActiveSession(cfg)}
          onSessionFinished={() => handleCompleteSession(activeSession?.sessionId)}
          onSessionStarted={() => {
            if (!activeSession?.sessionId) return
            setSessions((current) =>
              current.map((session) =>
                session.id === activeSession.sessionId ? { ...session, status: 'ongoing' } : session,
              ),
            )
          }}
          onExitToTeacher={() => setActivePage(activeSession?.sessionId ? 'buat-sesi' : 'dashboard')}
        />
        {toast && (
          <div className="toast-banner" role="status">
            <CheckCircle2 size={18} color="#ff4785" />
            <span>{toast}</span>
          </div>
        )}
      </>
    )
  }

  return (
    <div>
      {/* Mobile topbar */}
      <header className="mobile-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark" style={{ width: 32, height: 32, fontSize: 14 }}>
            D
          </div>
          <strong style={{ color: 'var(--deep-blue-900)', fontSize: 15 }}>
            Dolan Arena
          </strong>
        </div>
        <button
          type="button"
          className="btn-outline"
          style={{ padding: '7px 10px' }}
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <div className="app-shell">
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          totalQuestions={questions.length}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <main className="main-area">
          {activePage === 'beranda' && (
            <BerandaPage questions={questions} quizzes={quizzes} onNavigate={handleNavigate} />
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              questions={questions}
              quizzes={quizzes}
              onNavigate={handleNavigate}
              onSelectQuizForSession={handleSelectQuizForSession}
              onAddQuestionForQuiz={handleAddQuestionForQuiz}
              onEditQuiz={handleEditQuiz}
              onDeleteQuiz={(quizId) => {
                setSelectedQuizId(quizId)
                setActivePage('hapus-kuis')
              }}
            />
          )}

          {['buat-kuis', 'edit-kuis', 'hapus-kuis'].includes(activePage) && (
            <KuisFormPage
              mode={activePage === 'buat-kuis' ? 'create' : activePage === 'edit-kuis' ? 'edit' : 'delete'}
              quizzes={quizzes}
              quizId={selectedQuizId}
              questionCount={questions.filter((question) => question.quizId === selectedQuizId).length}
              onSave={handleSaveQuiz}
              onDelete={handleDeleteQuiz}
              onBack={() => setActivePage('dashboard')}
            />
          )}

          {activePage === 'tambah-soal' && (
            <TambahSoalPage
              questions={questions}
              quizzes={quizzes}
              defaultQuizId={selectedQuizId}
              defaultDuration={appSettings.game.defaultDuration}
              onAddQuestion={handleAddQuestion}
              onDeleteQuestion={handleDeleteQuestion}
              onBack={() => setActivePage('dashboard')}
              onNotify={showToast}
            />
          )}

          {activePage === 'buat-sesi' && (
            <SesiGamePage
              sessions={sessions}
              quizzes={quizzes}
              onCreate={() => {
                setSelectedSessionId(null)
                setSelectedQuizId((current) => current || quizzes[0]?.id || '')
                setActivePage('buat-sesi-form')
              }}
              onEdit={handleEditSession}
              onDuplicate={handleDuplicateSession}
              onDelete={handleDeleteSession}
              onStart={handleStartSession}
            />
          )}

          {['buat-sesi-form', 'edit-sesi-form'].includes(activePage) && (
            <BuatSesiPage
              questions={questions}
              quizzes={quizzes}
              defaultMode={appSettings.game.defaultMode}
              selectedQuizId={selectedQuizId}
              sessionToEdit={sessions.find((session) => session.id === selectedSessionId)}
              onBack={() => setActivePage('buat-sesi')}
              onSaveSession={handleSaveSession}
            />
          )}

          {activePage === 'ruang-kuis' && (
            <QuizLobbyPage
              questions={questions}
              quizzes={quizzes}
              onStartQuiz={handleStartStudentQuiz}
            />
          )}

          {activePage === 'ruang-kuis-game' && (
            <QuizGamePage
              key={studentQuizId}
              quizId={studentQuizId}
              questions={questions}
              quizzes={quizzes}
              onBack={() => setActivePage('ruang-kuis')}
            />
          )}

          {activePage === 'kelas' && (
            <KelasPage onNavigate={handleNavigate} onNotify={showToast} />
          )}

          {activePage === 'laporan' && (
            <LaporanPage questions={questions} quizzes={quizzes} sessions={sessions} />
          )}

          {activePage === 'pengaturan' && (
            <PengaturanPage
              settings={appSettings}
              onUpdate={setAppSettings}
              onResetBank={handleResetBank}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={18} color="#ff4785" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
