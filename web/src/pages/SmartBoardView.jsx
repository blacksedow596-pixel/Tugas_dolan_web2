import React, { useState, useEffect, useMemo } from 'react'
import {
  ArrowLeft,
  LogOut,
  Eye,
  EyeOff,
  ArrowRight,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { GAME_TEMPLATES, KELAS_OPTIONS } from '../data/questionsData'
import SmartBoardLogin from '../components/SmartBoardLogin'

const INITIAL_LEADERBOARD = [
  { name: 'Tim Kemuning', score: 880 },
  { name: 'Rara', score: 820 },
  { name: 'Dimas', score: 790 },
  { name: 'Salsa', score: 750 },
  { name: 'Fajar', score: 720 },
]

function generatePairCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = () => chars[Math.floor(Math.random() * chars.length)]
  return `${pick()}${pick()}${pick()}-${pick()}${pick()}${pick()}`
}

export default function SmartBoardView({
  questions,
  quizzes = GAME_TEMPLATES,
  preferences = {},
  initialScreen = 'host',
  sessionConfig,
  onSelectSession,
  onExitToTeacher,
  onSessionFinished,
  onSessionStarted,
}) {
  const [screen, setScreen] = useState(initialScreen) // 'login' | 'beranda' | 'host'
  const [teacherName, setTeacherName] = useState('Bu Ratna Sari')
  const [pairCode, setPairCode] = useState('K7Q-29D')
  const [codeTimer, setCodeTimer] = useState(60)
  const [activeKelasIdx, setActiveKelasIdx] = useState(0)
  const [screenHistory, setScreenHistory] = useState([])

  const navigateToScreen = (nextScreen) => {
    if (screen === nextScreen) return
    setScreenHistory((history) => [...history, screen])
    setScreen(nextScreen)
  }

  const handleBack = () => {
    const previousScreen = screenHistory[screenHistory.length - 1]
    if (!previousScreen) {
      onExitToTeacher()
      return
    }

    setScreenHistory((history) => history.slice(0, -1))
    setScreen(previousScreen)
  }

  // Host View state
  const fallbackTemplate = quizzes[0] || GAME_TEMPLATES[0]
  const activeSession = useMemo(
    () => sessionConfig || {
      kelas: KELAS_OPTIONS[activeKelasIdx],
      bab: fallbackTemplate.chapterDefault,
      template: fallbackTemplate,
      mode: preferences.defaultMode || 'latihan',
      questions: questions.filter((q) => q.quizId === fallbackTemplate.id),
    },
    [sessionConfig, activeKelasIdx, fallbackTemplate, questions, preferences.defaultMode],
  )

  const quizQuestions = useMemo(() => {
    const activeQuestions = activeSession.questions || []
    return activeQuestions.map((question) => {
      const questionWithDuration = {
        ...question,
        durasi: question.durasi || preferences.defaultDuration || 20,
      }
      if (!preferences.shuffleAnswers) return questionWithDuration
      const options = Object.entries(question.opsi || {})
      if (options.length < 2 || question.tipe === 'Isian singkat') return questionWithDuration

      const shuffled = [...options]
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1))
        const currentOption = shuffled[index]
        shuffled[index] = shuffled[swapIndex]
        shuffled[swapIndex] = currentOption
      }

      const randomizedOptions = {}
      let randomizedKey = question.kunci
      shuffled.forEach(([originalKey, answer], index) => {
        const nextKey = String.fromCharCode(65 + index)
        randomizedOptions[nextKey] = answer
        if (originalKey === question.kunci) randomizedKey = nextKey
      })
      return { ...questionWithDuration, opsi: randomizedOptions, kunci: randomizedKey }
    })
  }, [activeSession.questions, preferences.defaultDuration, preferences.shuffleAnswers])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState(quizQuestions[0]?.durasi || 20)
  const [answeredStudents, setAnsweredStudents] = useState(18)
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)
  const [leaderboard, setLeaderboard] = useState(INITIAL_LEADERBOARD)
  const [roomCode] = useState('482 913')

  const currentQ = quizQuestions[currentIdx]
  const totalStudents = 32

  useEffect(() => {
    setScreen(initialScreen)
    setScreenHistory([])
  }, [initialScreen])

  useEffect(() => {
    setCurrentIdx(0)
    setRevealed(false)
    setFinished(false)
    setTimeLeft(quizQuestions[0]?.durasi || 20)
    setAnsweredStudents(18)
  }, [sessionConfig])

  // Pair code refresh timer on Login SmartBoard
  useEffect(() => {
    if (screen !== 'login') return
    const interval = setInterval(() => {
      setCodeTimer((prev) => {
        if (prev <= 1) {
          setPairCode(generatePairCode())
          return 60
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [screen])

  // Countdown timer on Host View SmartBoard
  useEffect(() => {
    if (screen !== 'host' || finished || revealed || !currentQ) return
    if (timeLeft <= 0) {
      setRevealed(true)
      return
    }
    const timer = setTimeout(() => {
      setTimeLeft((t) => t - 1)
      setAnsweredStudents((s) => (s < totalStudents ? Math.min(totalStudents, s + 1) : s))
    }, 1000)
    return () => clearTimeout(timer)
  }, [screen, finished, revealed, timeLeft, currentQ])

  const handleLoginSubmit = (e) => {
    const namePart = e.split('@')[0]
    setTeacherName(namePart.charAt(0).toUpperCase() + namePart.slice(1))
    navigateToScreen('beranda')
  }

  const handleOpenQuizFromHome = (tpl) => {
    const qs = questions.filter((q) => q.quizId === tpl.id)
    onSelectSession({
      kelas: KELAS_OPTIONS[activeKelasIdx],
      bab: tpl.chapterDefault,
      template: tpl,
      mode: preferences.defaultMode || 'latihan',
      questions: qs,
    })
    navigateToScreen('host')
  }

  const handleNextQuestion = () => {
    if (currentIdx + 1 >= quizQuestions.length) {
      setFinished(true)
      onSessionFinished?.()
      return
    }
    const nextIdx = currentIdx + 1
    setCurrentIdx(nextIdx)
    setRevealed(false)
    setTimeLeft(quizQuestions[nextIdx]?.durasi || 20)
    setAnsweredStudents(12)
    setLeaderboard((prev) =>
      prev.map((row, idx) => ({
        ...row,
        score: row.score + (idx === 0 ? 45 : 30 - idx * 4),
      }))
    )
  }

  const handleRestartHost = () => {
    setCurrentIdx(0)
    setRevealed(false)
    setFinished(false)
    onSessionStarted?.()
    setTimeLeft(quizQuestions[0]?.durasi || 20)
    setAnsweredStudents(18)
    setLeaderboard(INITIAL_LEADERBOARD)
  }

  const activeKelas = KELAS_OPTIONS[activeKelasIdx]
  const playAnswerSound = () => {
    if (!preferences.soundEffects || !window.AudioContext) return
    const audioContext = new window.AudioContext()
    const oscillator = audioContext.createOscillator()
    const volume = audioContext.createGain()
    oscillator.frequency.value = 660
    volume.gain.value = 0.06
    oscillator.connect(volume)
    volume.connect(audioContext.destination)
    oscillator.start()
    oscillator.stop(audioContext.currentTime + 0.12)
    oscillator.onended = () => audioContext.close()
  }

  return (
    <div className="sb-fullscreen">
      <div className="sb-inner">
        {/* ================= SMARTBOARD TOP BAR ================= */}
        <header className="sb-topbar">
          <div className="sb-brand">
            <div className="sb-brand-logo">D</div>
            <span className="sb-brand-name">Dolan Arena</span>
            <span className="sb-brand-meta">
              {screen === 'login' && `SmartBoard · Ruang ${activeKelas}`}
              {screen === 'beranda' && `${teacherName} · Matematika`}
              {screen === 'host' &&
                `${activeSession.template.name} · Matematika · ${
                  activeSession.bab.split(' · ')[0]
                }`}
            </span>
          </div>

          <div className="sb-topbar-right">
            {/* Switcher antar 3 layar SmartBoard sesuai foto */}
            <div className="sb-switch-tabs" role="tablist" aria-label="Tampilan SmartBoard">
              <button
                type="button"
                className={`sb-tab-btn ${screen === 'login' ? 'active' : ''}`}
                onClick={() => navigateToScreen('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`sb-tab-btn ${screen === 'beranda' ? 'active' : ''}`}
                onClick={() => navigateToScreen('beranda')}
              >
                Beranda
              </button>
              <button
                type="button"
                className={`sb-tab-btn ${screen === 'host' ? 'active' : ''}`}
                onClick={() => navigateToScreen('host')}
              >
                Host View
              </button>
            </div>

            {screen === 'host' && !finished && (
              <>
                <span className="sb-brand-meta" style={{ fontWeight: 700, color: 'var(--deep-blue-900)' }}>
                  Soal {currentIdx + 1} / {quizQuestions.length}
                </span>
                <span className="sb-room-badge">
                  <span style={{ fontWeight: 500, fontSize: 11, color: 'var(--text-muted)' }}>Kode room</span>
                  <span style={{ color: 'var(--pink-600)' }}>{roomCode}</span>
                </span>
              </>
            )}

            {screen === 'beranda' && (
              <button
                type="button"
                className="sb-ghost-btn"
                onClick={() => navigateToScreen('login')}
              >
                <LogOut size={14} />
                Keluar
              </button>
            )}

            <button type="button" className="sb-ghost-btn" onClick={handleBack}>
              <ArrowLeft size={14} />
              Kembali
            </button>
          </div>
        </header>

        {/* ================= 1. LOGIN SMARTBOARD ================= */}
        {screen === 'login' && (
          <SmartBoardLogin
            pairCode={pairCode}
            codeTimer={codeTimer}
            onLogin={handleLoginSubmit}
            onRefreshCode={() => {
              setPairCode(generatePairCode())
              setCodeTimer(60)
            }}
          />
        )}

        {/* ================= 2. BERANDA SMARTBOARD ================= */}
        {screen === 'beranda' && (
          <section>
            <h1 className="sb-heading">Selamat datang, siap main?</h1>
            <p className="sb-sub">Sesi yang dibuat di dashboard guru muncul di sini.</p>

            <div className="sb-home-grid">
              {/* Left: Sesi siap dimainkan */}
              <div className="sb-glass-card">
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    marginBottom: 14,
                  }}
                >
                  Sesi siap dimainkan
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {quizzes.map((tpl) => {
                    const count = questions.filter((q) => q.quizId === tpl.id).length
                    return (
                      <div key={tpl.id} className="sb-session-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                          <div
                            className={`quiz-code-badge badge-${tpl.accent}`}
                            style={{ width: 46, height: 46, fontSize: 15 }}
                          >
                            {tpl.code}
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 800, fontSize: 'clamp(14px, 1.2vw, 16px)' }}>
                              {tpl.name}
                            </div>
                            <div
                              style={{
                                fontSize: 'clamp(11.5px, 0.9vw, 12.5px)',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {tpl.chapterDefault} · {count} soal · mode{' '}
                              {tpl.id === 'territory-grid' ? 'Arena (tim)' : 'Latihan'}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn-pink"
                          onClick={() => handleOpenQuizFromHome(tpl)}
                        >
                          Buka di layar
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Right: Kelas aktif & Riwayat sesi */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="sb-glass-card">
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 6 }}>
                    Kelas aktif
                  </div>
                  <div style={{ fontSize: 'clamp(22px, 2vw, 28px)', fontWeight: 800 }}>
                    {activeKelas}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 14 }}>
                    32 siswa terdaftar
                  </div>
                  <button
                    type="button"
                    className="sb-ghost-btn"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => setActiveKelasIdx((i) => (i + 1) % KELAS_OPTIONS.length)}
                  >
                    Ganti kelas
                  </button>
                </div>

                <div className="sb-glass-card">
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
                    Riwayat sesi
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { name: 'Speed Clash · Bab 3', when: 'Kemarin' },
                      { name: 'Speed Clash · Bab 1', when: 'Senin' },
                      { name: 'Territory Grid · Bab 2', when: 'Minggu lalu' },
                    ].map((h) => (
                      <div
                        key={h.name}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 12.5,
                          paddingBottom: 8,
                          borderBottom: '1px solid var(--border-color)',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{h.name}</span>
                        <span style={{ color: 'var(--pink-600)' }}>{h.when}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ================= 3. HOST VIEW SMARTBOARD ================= */}
        {screen === 'host' && finished && (
          <section className="sb-glass-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 20,
                background: 'linear-gradient(135deg, var(--pink-500), var(--pink-400))',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 16px',
                boxShadow: 'var(--shadow-pink)',
              }}
            >
              <Trophy size={36} color="#fff" />
            </div>
            <h1 className="sb-heading">Sesi {activeSession.template.name} Selesai!</h1>
            <p className="sb-sub">
              Seluruh {quizQuestions.length} soal di kelas {activeSession.kelas} telah selesai
              ditampilkan di SmartBoard.
            </p>

            <div style={{ maxWidth: 460, margin: '0 auto 24px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {leaderboard.map((row, idx) => (
                <div key={row.name} className="sb-lb-row" style={{ padding: '10px 14px' }}>
                  <span>
                    <strong style={{ color: 'var(--pink-600)', marginRight: 8 }}>#{idx + 1}</strong>
                    {row.name}
                  </span>
                  <strong>{row.score} pts</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="sb-ghost-btn" onClick={() => navigateToScreen('beranda')}>
                Beranda SmartBoard
              </button>
              <button type="button" className="btn-pink" onClick={handleRestartHost}>
                <RotateCcw size={15} />
                Ulangi Sesi ({quizQuestions.length} Soal)
              </button>
            </div>
          </section>
        )}

        {screen === 'host' && !finished && currentQ && (
          <section className="sb-host-grid">
            {/* Left: Question Display + 2x2 Options */}
            <div className="sb-host-left">
              <div className="sb-question-stage">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span className="pill pill-pink">{currentQ.bloom}</span>
                  <span className="pill" style={{ background: 'var(--deep-blue-50)', color: 'var(--deep-blue-900)' }}>
                    {currentQ.kesulitan}
                  </span>
                </div>

                <h1 className="sb-question-text">{currentQ.teks}</h1>

                {revealed && (
                  <div
                    style={{
                      background: 'var(--pink-50)',
                      border: '1px solid var(--pink-200)',
                      borderRadius: 14,
                      padding: '10px 16px',
                      fontSize: 'clamp(12px, 1vw, 14px)',
                      color: 'var(--deep-blue-900)',
                      maxWidth: '54ch',
                    }}
                  >
                    <strong>
                      {currentQ.tipe === 'Isian singkat'
                        ? 'Jawaban benar:'
                        : `Kunci ${currentQ.kunci}:`}
                    </strong>{' '}
                    {currentQ.tipe === 'Isian singkat' && `${currentQ.opsi[currentQ.kunci]} · `}
                    {preferences.showExplanation && currentQ.pembahasan}
                  </div>
                )}
              </div>

              <div className="sb-options-grid">
                {currentQ.tipe === 'Isian singkat' ? (
                  <div className="sb-option-tile" style={{ gridColumn: '1 / -1' }}>
                    Isian singkat · siswa menuliskan jawaban pada perangkat masing-masing.
                  </div>
                ) : (
                  Object.entries(currentQ.opsi || {}).map(([key, answer], index) => {
                    const classNames = ['sb-opt-a', 'sb-opt-b', 'sb-opt-c', 'sb-opt-d']
                    const isCorrect = key === currentQ.kunci
                    const extraClass = revealed
                      ? isCorrect
                        ? 'is-revealed-correct'
                        : 'is-dimmed'
                      : ''
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`sb-option-tile ${classNames[index % classNames.length]} ${extraClass}`}
                        onClick={() => {
                          if (revealed) return
                          setRevealed(true)
                          playAnswerSound()
                        }}
                      >
                        <span className="sb-opt-letter">{key}</span>
                        <span style={{ overflowWrap: 'anywhere' }}>{answer}</span>
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            {/* Right: Sisa waktu + Papan peringkat + Bottom Controls */}
            <aside className="sb-host-right">
              <div className="sb-timer-card">
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>
                  Sisa waktu
                </div>
                <div className="sb-timer-num">{timeLeft}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                  detik
                </div>
                <div
                  style={{
                    height: 7,
                    background: 'var(--deep-blue-100)',
                    borderRadius: 999,
                    overflow: 'hidden',
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(0, (timeLeft / (currentQ.durasi || 20)) * 100)}%`,
                      background: 'linear-gradient(90deg, var(--pink-500), var(--pink-400))',
                      transition: 'width 0.4s linear',
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                  {answeredStudents} dari {totalStudents} siswa sudah menjawab
                </div>
              </div>

              <div className="sb-leaderboard-card">
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>
                  Papan peringkat
                </div>
                {leaderboard.map((row, idx) => (
                  <div key={row.name} className="sb-lb-row">
                    <span>
                      <strong style={{ color: 'var(--pink-600)', marginRight: 8 }}>{idx + 1}</strong>
                      {row.name}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--deep-blue-900)' }}>{row.score}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 10 }}>
                <button
                  type="button"
                  className="sb-ghost-btn"
                  style={{ justifyContent: 'center', padding: '11px 10px' }}
                  onClick={() => setRevealed((r) => !r)}
                >
                  {revealed ? <EyeOff size={15} /> : <Eye size={15} />}
                  {revealed ? 'Tutup jawaban' : 'Buka jawaban'}
                </button>
                <button
                  type="button"
                  className="btn-pink"
                  style={{ justifyContent: 'center', padding: '11px 12px' }}
                  onClick={handleNextQuestion}
                >
                  {currentIdx + 1 >= quizQuestions.length ? 'Selesai' : 'Soal berikutnya'}
                  <ArrowRight size={15} />
                </button>
              </div>
            </aside>
          </section>
        )}
      </div>
    </div>
  )
}
