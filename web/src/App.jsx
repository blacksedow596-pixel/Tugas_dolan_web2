import React, { useState, useEffect, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, CheckCircle2 } from 'lucide-react'
import { PAGE_TO_PATH, resolvePageFromPath } from './router'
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
import LoginPage from './pages/LoginPage'
import './pages/StudentQuiz.css'
import {
  BerandaPage,
  KelasPage,
} from './pages/ExtraPages'
import { INITIAL_QUESTIONS, GAME_TEMPLATES } from './data/questionsData'
import { INITIAL_SESSIONS } from './data/sessionsData'
import {
  PAKAI_DUMMY,
  logoutGuru,
  ambilGuruTersimpan,
  ambilDaftarKuis,
  ambilDaftarSoal,
  ambilDaftarSesi,
  ambilDaftarKelas,
  simpanSoal as apiSimpanSoal,
  ubahSoal as apiUbahSoal,
  hapusSoal as apiHapusSoal,
  simpanKuis as apiSimpanKuis,
  arsipKuis as apiArsipKuis,
  buatSesi as apiBuatSesi,
  ubahSesi as apiUbahSesi,
  duplikatSesi as apiDuplikatSesi,
  arsipSesi as apiArsipSesi,
} from './services/api'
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
  const [classes, setClasses] = useState([])

  const location = useLocation()
  const navigate = useNavigate()
  const initialRoute = resolvePageFromPath(location.pathname)

  const [activePage, setActivePage] = useState(() =>
    !PAKAI_DUMMY && !localStorage.getItem('token') && initialRoute.page !== 'smartboard'
      ? 'login'
      : initialRoute.page,
  )
  const [smartboardScreen, setSmartboardScreen] = useState(initialRoute.arenaScreen || 'beranda')
  const [smartboardKodeRoom, setSmartboardKodeRoom] = useState(initialRoute.kodeRoom || '')
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => PAKAI_DUMMY || Boolean(localStorage.getItem('token')),
  )
  const [teacher, setTeacher] = useState(() => ambilGuruTersimpan())

  // Sinkronkan perubahan URL browser <-> state activePage
  useEffect(() => {
    let targetPath
    if (activePage === 'smartboard') {
      if (smartboardScreen === 'login') targetPath = '/arena'
      else if (smartboardScreen === 'speed' && smartboardKodeRoom) {
        targetPath = `/arena/speed/${encodeURIComponent(smartboardKodeRoom)}`
      } else if (smartboardScreen === 'sawah' && smartboardKodeRoom) {
        targetPath = `/arena/sawah/${encodeURIComponent(smartboardKodeRoom)}`
      } else {
        targetPath = '/arena/beranda'
      }
    } else {
      targetPath = PAGE_TO_PATH[activePage] || '/guru/bank-soal'
    }

    if (location.pathname !== targetPath) {
      navigate(targetPath, { replace: activePage === 'login' })
    }
  }, [activePage, smartboardScreen, smartboardKodeRoom, navigate, location.pathname])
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

  const loadBackendData = useCallback(async () => {
    if (PAKAI_DUMMY || !localStorage.getItem('token')) return
    try {
      const [apiQuizzes, apiQuestions, apiSessions, apiClasses] = await Promise.all([
        ambilDaftarKuis('semua'),
        ambilDaftarSoal(),
        ambilDaftarSesi('', 'semua'),
        ambilDaftarKelas(),
      ])
      if (Array.isArray(apiQuizzes)) {
        setQuizzes(apiQuizzes)
        const firstActive = apiQuizzes.find((q) => !q.diarsipkan)
        if (firstActive?.id) setSelectedQuizId(firstActive.id)
      }
      if (Array.isArray(apiQuestions)) setQuestions(apiQuestions)
      if (Array.isArray(apiSessions)) setSessions(apiSessions)
      if (Array.isArray(apiClasses)) setClasses(apiClasses)
    } catch (err) {
      if (!localStorage.getItem('token')) {
        setIsAuthenticated(false)
        setActivePage('login')
      }
      showToast(err.message || 'Gagal memuat data dari MySQL.')
    }
  }, [showToast])

  useEffect(() => {
    loadBackendData()
  }, [loadBackendData])

  const handleLoginSuccess = async (result) => {
    setIsAuthenticated(true)
    setTeacher(result?.guru || ambilGuruTersimpan())
    await loadBackendData()
    setActivePage('beranda')
    showToast(`Selamat datang, ${result?.guru?.nama || 'Guru'}!`)
  }

  const handleLogout = () => {
    logoutGuru()
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(QUIZZES_STORAGE_KEY)
    localStorage.removeItem(SESSIONS_STORAGE_KEY)
    setIsAuthenticated(false)
    setTeacher(null)
    if (!PAKAI_DUMMY) {
      setActivePage('login')
    }
    showToast('Anda telah keluar dari akun guru.')
  }

  const handleNavigate = (pageId) => {
    if (pageId === 'smartboard-login' || pageId === 'smartboard') {
      setSmartboardKodeRoom('')
      setSmartboardScreen(isAuthenticated ? 'beranda' : 'login')
      setActivePage('smartboard')
      return
    }
    setActivePage(pageId)
  }

  const handleAddQuestion = async (newQ) => {
    let savedQuestion = newQ
    if (!PAKAI_DUMMY) {
      try {
        savedQuestion = await apiSimpanSoal(newQ)
      } catch (err) {
        showToast(err.message || 'Gagal menyimpan soal ke server.')
        return false
      }
    } else {
      await apiSimpanSoal(newQ)
    }
    setQuestions((prev) => [savedQuestion, ...prev])
    const tpl = quizzes.find((t) => t.id === savedQuestion.quizId)
    showToast(`Soal baru ditambahkan ke ${tpl ? tpl.name : 'bank soal'}!`)
    return true
  }

  const handleUpdateQuestion = async (id, updatedQ) => {
    let savedQuestion = { id, ...updatedQ }
    if (!PAKAI_DUMMY) {
      try {
        savedQuestion = await apiUbahSoal(id, updatedQ)
      } catch (err) {
        showToast(err.message || 'Gagal memperbarui soal di server.')
        return false
      }
    } else {
      await apiUbahSoal(id, updatedQ)
    }
    setQuestions((prev) => prev.map((q) => (q.id === id ? savedQuestion : q)))
    showToast('Perubahan soal berhasil disimpan.')
    return true
  }

  const handleDeleteQuestion = async (id) => {
    if (!PAKAI_DUMMY) {
      try {
        await apiHapusSoal(id)
      } catch (err) {
        showToast(err.message || 'Gagal menghapus soal di server.')
        return
      }
    } else {
      await apiHapusSoal(id)
    }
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

  const handleSaveQuiz = async (quiz) => {
    const existing = quizzes.some((item) => item.id === quiz.id)
    let savedQuiz = quiz
    try {
      savedQuiz = await apiSimpanKuis(quiz, existing)
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan kuis.')
      return
    }
    setQuizzes((current) =>
      existing
        ? current.map((item) => (item.id === savedQuiz.id ? savedQuiz : item))
        : [...current, savedQuiz],
    )
    setSelectedQuizId(savedQuiz.id)
    setActivePage('dashboard')
    showToast(existing ? `Kuis ${savedQuiz.name} diperbarui.` : `Kuis ${savedQuiz.name} berhasil dibuat.`)
  }

  const handleEditQuiz = (quizId) => {
    setSelectedQuizId(quizId)
    setActivePage('edit-kuis')
  }

  const handleDeleteQuiz = async (quizId) => {
    const quiz = quizzes.find((item) => item.id === quizId)
    if (!quiz) return

    let archivedQuiz = { ...quiz, diarsipkan: true, badge: 'Diarsipkan' }
    try {
      archivedQuiz = await apiArsipKuis(quizId, true)
    } catch (err) {
      showToast(err.message || 'Gagal mengarsipkan bank soal.')
      return
    }

    setQuizzes((current) =>
      current.map((item) => (item.id === quizId ? { ...item, ...archivedQuiz, diarsipkan: true, badge: 'Diarsipkan' } : item)),
    )
    if (selectedQuizId === quizId) {
      setSelectedQuizId(quizzes.find((item) => item.id !== quizId && !item.diarsipkan)?.id || '')
    }
    setActivePage('dashboard')
    showToast(`Bank soal "${quiz.name}" berhasil diarsipkan.`)
  }

  const handleRestoreQuiz = async (quizId) => {
    const quiz = quizzes.find((item) => item.id === quizId)
    if (!quiz) return

    let restoredQuiz = { ...quiz, diarsipkan: false }
    try {
      restoredQuiz = await apiArsipKuis(quizId, false)
    } catch (err) {
      showToast(err.message || 'Gagal memulihkan bank soal.')
      return
    }

    setQuizzes((current) =>
      current.map((item) => (item.id === quizId ? { ...item, ...restoredQuiz, diarsipkan: false } : item)),
    )
    showToast(`Bank soal "${quiz.name}" berhasil dipulihkan.`)
  }

  const handleAddQuestionForQuiz = (quizId) => {
    setSelectedQuizId(quizId)
    setActivePage('tambah-soal')
  }

  const handleStartStudentQuiz = (quizId) => {
    setStudentQuizId(quizId)
    setActivePage('ruang-kuis-game')
  }

  const handleSaveSession = async (session, launch) => {
    const exists = sessions.some((item) => item.id === session.id)
    let savedSession = session
    try {
      savedSession = exists
        ? await apiUbahSesi(session.id, session)
        : await apiBuatSesi(session)
    } catch (err) {
      if (!PAKAI_DUMMY) {
        showToast(err.message || 'Gagal menyimpan sesi ke database.')
        return
      }
    }
    const mergedSession = { ...session, ...savedSession }
    setSessions((current) =>
      exists
        ? current.map((item) => (item.id === mergedSession.id ? mergedSession : item))
        : [mergedSession, ...current],
    )
    setSelectedSessionId(null)
    if (launch) {
      handleStartSession(mergedSession)
      return
    }
    setActivePage('buat-sesi')
    showToast(`Sesi ${mergedSession.nama} berhasil disimpan.`)
  }

  const handleStartSession = async (session) => {
    let targetSession = session
    if (!PAKAI_DUMMY && session.status !== 'ongoing' && /^\d+$/.test(String(session.id))) {
      try {
        targetSession = await apiUbahSesi(session.id, { status: 'ongoing' })
      } catch (err) {
        showToast(err.message || 'Gagal memulai sesi.')
        return
      }
    }

    const merged = { ...session, ...targetSession, status: 'ongoing' }
    setSessions((current) =>
      current.map((item) => (item.id === merged.id ? merged : item)),
    )
    setActiveSession(merged)
    // Arahkan ke halaman Pilih Sesi SmartBoard (/arena/beranda), bukan langsung masuk ke game.
    setSmartboardKodeRoom('')
    setSmartboardScreen('beranda')
    setActivePage('smartboard')
  }

  const handleEditSession = (sessionId) => {
    const session = sessions.find((item) => item.id === sessionId)
    if (!session) return
    setSelectedSessionId(sessionId)
    setSelectedQuizId(session.quizId)
    setActivePage('edit-sesi-form')
  }

  const handleDuplicateSession = async (session) => {
    if (!PAKAI_DUMMY && /^\d+$/.test(String(session.id))) {
      try {
        const duplicate = await apiDuplikatSesi(session.id)
        setSessions((current) => [duplicate, ...current])
        showToast(`Sesi ${duplicate.nama} digandakan sebagai draf.`)
        return
      } catch (err) {
        showToast(err.message || 'Gagal menduplikasi sesi.')
        return
      }
    }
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

  const handleArchiveSession = async (sessionId) => {
    try {
      const archived = await apiArsipSesi(sessionId, true)
      setSessions((current) =>
        current.map((session) =>
          session.id === sessionId ? { ...session, ...archived, diarsipkan: true } : session,
        ),
      )
      showToast('Sesi berhasil diarsipkan.')
    } catch (err) {
      if (!PAKAI_DUMMY) {
        showToast(err.message || 'Gagal mengarsipkan sesi di database.')
        return
      }
      setSessions((current) =>
        current.map((session) =>
          session.id === sessionId ? { ...session, diarsipkan: true } : session,
        ),
      )
      showToast('Sesi berhasil diarsipkan.')
    }
  }

  const handleRestoreSession = async (sessionId) => {
    try {
      const restored = await apiArsipSesi(sessionId, false)
      setSessions((current) =>
        current.map((session) =>
          session.id === sessionId ? { ...session, ...restored, diarsipkan: false } : session,
        ),
      )
      showToast('Sesi berhasil dipulihkan.')
    } catch (err) {
      if (!PAKAI_DUMMY) {
        showToast(err.message || 'Gagal memulihkan sesi di database.')
        return
      }
      setSessions((current) =>
        current.map((session) =>
          session.id === sessionId ? { ...session, diarsipkan: false } : session,
        ),
      )
      showToast('Sesi berhasil dipulihkan.')
    }
  }

  const handleCompleteSession = async (sessionId) => {
    if (!sessionId) return
    try {
      await apiUbahSesi(sessionId, { status: 'completed' })
    } catch {
      // ignore if offline
    }
    setSessions((current) =>
      current.map((session) =>
        session.id === sessionId ? { ...session, status: 'completed' } : session,
      ),
    )
  }

  if (activePage === 'login' || (!PAKAI_DUMMY && !isAuthenticated && activePage !== 'smartboard')) {
    return (
      <>
        <LoginPage onLoginSuccess={handleLoginSuccess} />
        {toast && (
          <div className="toast-banner" role="status">
            <CheckCircle2 size={18} color="#6359C9" />
            <span>{toast}</span>
          </div>
        )}
      </>
    )
  }

  if (activePage === 'smartboard') {
    return (
      <>
        <SmartBoardView
          initialScreen={smartboardScreen}
          kodeRoom={smartboardKodeRoom}
          onNavigateArena={(nextScreen, nextKode = '') => {
            setSmartboardKodeRoom(nextKode)
            setSmartboardScreen(nextScreen)
          }}
          onSessionStatusChanged={loadBackendData}
          onLoginSuccess={() => {
            setIsAuthenticated(true)
            setTeacher(ambilGuruTersimpan())
            loadBackendData()
          }}
          onLogoutSuccess={() => {
            setIsAuthenticated(false)
            setTeacher(null)
          }}
          onExitToTeacher={() => {
            loadBackendData()
            setActivePage(activeSession?.id ? 'buat-sesi' : 'dashboard')
          }}
        />
        {toast && (
          <div className="toast-banner" role="status">
            <CheckCircle2 size={18} color="#6359C9" />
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
          onLogout={handleLogout}
          teacherName={teacher?.nama}
          totalQuestions={questions.filter((q) => quizzes.some((k) => k.id === q.quizId && !k.diarsipkan)).length}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <main className="main-area">
          {activePage === 'beranda' && (
            <BerandaPage
              questions={questions}
              quizzes={quizzes}
              sessions={sessions}
              classes={classes}
              teacherName={teacher?.nama || 'Guru'}
              onNavigate={handleNavigate}
            />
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
              onRestoreQuiz={handleRestoreQuiz}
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
              quizzes={quizzes.filter((quiz) => !quiz.diarsipkan)}
              defaultQuizId={selectedQuizId}
              defaultDuration={appSettings.game.defaultDuration}
              onAddQuestion={handleAddQuestion}
              onUpdateQuestion={handleUpdateQuestion}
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
                setSelectedQuizId((current) => {
                  const found = quizzes.find((q) => q.id === current && !q.diarsipkan)
                  return found?.id || quizzes.find((q) => !q.diarsipkan)?.id || ''
                })
                setActivePage('buat-sesi-form')
              }}
              onEdit={handleEditSession}
              onDuplicate={handleDuplicateSession}
              onArchive={handleArchiveSession}
              onRestore={handleRestoreSession}
              onStart={handleStartSession}
            />
          )}

          {['buat-sesi-form', 'edit-sesi-form'].includes(activePage) && (
            <BuatSesiPage
              questions={questions}
              quizzes={quizzes}
              classes={classes}
              defaultMode={appSettings.game.defaultMode}
              defaultDuration={appSettings.game.defaultDuration}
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
            <KelasPage
              onNavigate={handleNavigate}
              onNotify={showToast}
              onClassesChanged={loadBackendData}
            />
          )}

          {activePage === 'laporan' && (
            <LaporanPage
              questions={questions}
              quizzes={quizzes}
              sessions={sessions}
              classes={classes}
            />
          )}

          {activePage === 'pengaturan' && (
            <PengaturanPage
              settings={appSettings}
              teacher={teacher}
              onProfileUpdated={(updatedGuru) => {
                setTeacher(updatedGuru)
              }}
              onUpdate={setAppSettings}
              onResetBank={handleResetBank}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="toast-banner" role="status">
          <CheckCircle2 size={18} color="#6359C9" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
