import React, { useState, useEffect } from 'react'
import { Menu, X, CheckCircle2 } from 'lucide-react'
import Sidebar from './components/Sidebar'
import DashboardPage from './pages/DashboardPage'
import TambahSoalPage from './pages/TambahSoalPage'
import BuatSesiPage from './pages/BuatSesiPage'
import SmartBoardView from './pages/SmartBoardView'
import QuizLobbyPage from './pages/QuizLobbyPage'
import QuizGamePage from './pages/QuizGamePage'
import './pages/StudentQuiz.css'
import {
  BerandaPage,
  KelasPage,
  LaporanPage,
  PengaturanPage,
} from './pages/ExtraPages'
import { INITIAL_QUESTIONS, GAME_TEMPLATES } from './data/questionsData'

const STORAGE_KEY = 'asalink_arena_questions_v1'

export default function App() {
  const [questions, setQuestions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_QUESTIONS
  })

  const [activePage, setActivePage] = useState('dashboard')
  const [smartboardScreen, setSmartboardScreen] = useState('host')
  const [selectedQuizId, setSelectedQuizId] = useState('speed-clash')
  const [studentQuizId, setStudentQuizId] = useState(null)
  const [activeSession, setActiveSession] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(questions))
    } catch {
      // ignore storage errors
    }
  }, [questions])

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current))
    }, 3200)
  }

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
    const tpl = GAME_TEMPLATES.find((t) => t.id === newQ.quizId)
    showToast(`Soal baru ditambahkan ke ${tpl ? tpl.name : 'bank soal'}!`)
  }

  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id))
    showToast('Soal dihapus dari daftar.')
  }

  const handleResetBank = () => {
    setQuestions(INITIAL_QUESTIONS)
    showToast('Bank soal dikembalikan ke 34 soal awal.')
  }

  const handleSelectQuizForSession = (quizId) => {
    setSelectedQuizId(quizId)
    setActivePage('buat-sesi')
  }

  const handleAddQuestionForQuiz = (quizId) => {
    setSelectedQuizId(quizId)
    setActivePage('tambah-soal')
  }

  const handleQuickPlayQuiz = (quizId) => {
    const tpl = GAME_TEMPLATES.find((t) => t.id === quizId) || GAME_TEMPLATES[0]
    const quizQs = questions.filter((q) => q.quizId === quizId)
    setActiveSession({
      kelas: 'XI IPA 2',
      bab: tpl.chapterDefault,
      jumlahSoal: quizQs.length,
      template: tpl,
      mode: 'latihan',
      questions: quizQs,
    })
    setSmartboardScreen('host')
    setActivePage('smartboard')
  }

  const handleStartStudentQuiz = (quizId) => {
    setStudentQuizId(quizId)
    setActivePage('ruang-kuis-game')
  }

  const handleLaunchSmartBoard = (sessionConfig) => {
    setActiveSession(sessionConfig)
    setSmartboardScreen('host')
    setActivePage('smartboard')
  }

  if (activePage === 'smartboard') {
    return (
      <>
        <SmartBoardView
          questions={questions}
          initialScreen={smartboardScreen}
          sessionConfig={activeSession}
          onSelectSession={(cfg) => setActiveSession(cfg)}
          onExitToTeacher={() => setActivePage('dashboard')}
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
            A
          </div>
          <strong style={{ color: 'var(--deep-blue-900)', fontSize: 15 }}>
            ASALink Arena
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
            <BerandaPage questions={questions} onNavigate={handleNavigate} />
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              questions={questions}
              onNavigate={handleNavigate}
              onSelectQuizForSession={handleSelectQuizForSession}
              onQuickPlayQuiz={handleQuickPlayQuiz}
              onAddQuestionForQuiz={handleAddQuestionForQuiz}
            />
          )}

          {activePage === 'tambah-soal' && (
            <TambahSoalPage
              questions={questions}
              defaultQuizId={selectedQuizId}
              onAddQuestion={handleAddQuestion}
              onDeleteQuestion={handleDeleteQuestion}
              onBack={() => setActivePage('dashboard')}
              onNotify={showToast}
            />
          )}

          {activePage === 'buat-sesi' && (
            <BuatSesiPage
              questions={questions}
              selectedQuizId={selectedQuizId}
              onBack={() => setActivePage('dashboard')}
              onLaunchSmartBoard={handleLaunchSmartBoard}
            />
          )}

          {activePage === 'ruang-kuis' && (
            <QuizLobbyPage
              questions={questions}
              onStartQuiz={handleStartStudentQuiz}
            />
          )}

          {activePage === 'ruang-kuis-game' && (
            <QuizGamePage
              key={studentQuizId}
              quizId={studentQuizId}
              questions={questions}
              onBack={() => setActivePage('ruang-kuis')}
            />
          )}

          {activePage === 'kelas' && <KelasPage onNavigate={handleNavigate} />}

          {activePage === 'laporan' && <LaporanPage />}

          {activePage === 'pengaturan' && (
            <PengaturanPage onResetBank={handleResetBank} onNotify={showToast} />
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
