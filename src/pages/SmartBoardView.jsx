import React, { useState, useEffect } from 'react'
import {
  ArrowLeft,
  QrCode,
  LogOut,
  Eye,
  EyeOff,
  ArrowRight,
  RotateCcw,
  Trophy,
  RefreshCw,
} from 'lucide-react'
import { GAME_TEMPLATES, KELAS_OPTIONS } from '../data/questionsData'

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
  initialScreen = 'host',
  sessionConfig,
  onSelectSession,
  onExitToTeacher,
}) {
  const [screen, setScreen] = useState(initialScreen) // 'login' | 'beranda' | 'host'
  const [teacherName, setTeacherName] = useState('Bu Ratna Sari')
  const [email, setEmail] = useState('ratna@asalink.sch.id')
  const [password, setPassword] = useState('••••••••••')
  const [autoLogout, setAutoLogout] = useState(true)
  const [pairCode, setPairCode] = useState('K7Q-29D')
  const [codeTimer, setCodeTimer] = useState(60)
  const [activeKelasIdx, setActiveKelasIdx] = useState(0)

  // Host View state
  const activeSession = sessionConfig || {
    kelas: KELAS_OPTIONS[activeKelasIdx],
    bab: GAME_TEMPLATES[0].chapterDefault,
    template: GAME_TEMPLATES[0],
    mode: 'latihan',
    questions: questions.filter((q) => q.quizId === 'speed-clash'),
  }

  const quizQuestions = activeSession.questions || []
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
    e.preventDefault()
    if (email.includes('@')) {
      const namePart = email.split('@')[0]
      setTeacherName(namePart.charAt(0).toUpperCase() + namePart.slice(1))
    }
    setScreen('beranda')
  }

  const handleOpenQuizFromHome = (tpl) => {
    const qs = questions.filter((q) => q.quizId === tpl.id)
    onSelectSession({
      kelas: KELAS_OPTIONS[activeKelasIdx],
      bab: tpl.chapterDefault,
      template: tpl,
      mode: tpl.id === 'territory-grid' ? 'arena' : 'latihan',
      questions: qs,
    })
    setScreen('host')
  }

  const handleNextQuestion = () => {
    if (currentIdx + 1 >= quizQuestions.length) {
      setFinished(true)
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
    setTimeLeft(quizQuestions[0]?.durasi || 20)
    setAnsweredStudents(18)
    setLeaderboard(INITIAL_LEADERBOARD)
  }

  const activeKelas = KELAS_OPTIONS[activeKelasIdx]

  return (
    <div className="sb-fullscreen">
      <div className="sb-inner">
        {/* ================= SMARTBOARD TOP BAR ================= */}
        <header className="sb-topbar">
          <div className="sb-brand">
            <div className="sb-brand-logo">A</div>
            <span className="sb-brand-name">ASALink Arena</span>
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
                onClick={() => setScreen('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={`sb-tab-btn ${screen === 'beranda' ? 'active' : ''}`}
                onClick={() => setScreen('beranda')}
              >
                Beranda
              </button>
              <button
                type="button"
                className={`sb-tab-btn ${screen === 'host' ? 'active' : ''}`}
                onClick={() => setScreen('host')}
              >
                Host View
              </button>
            </div>

            {screen === 'host' && !finished && (
              <>
                <span className="sb-brand-meta" style={{ fontWeight: 700, color: '#fff' }}>
                  Soal {currentIdx + 1} / {quizQuestions.length}
                </span>
                <span className="sb-room-badge">
                  <span style={{ fontWeight: 500, fontSize: 11, opacity: 0.75 }}>Kode room</span>
                  <span style={{ color: 'var(--pink-200)' }}>{roomCode}</span>
                </span>
              </>
            )}

            {screen === 'beranda' && (
              <button
                type="button"
                className="sb-ghost-btn"
                onClick={() => setScreen('login')}
              >
                <LogOut size={14} />
                Keluar
              </button>
            )}

            <button type="button" className="sb-ghost-btn" onClick={onExitToTeacher}>
              <ArrowLeft size={14} />
              Dashboard Guru
            </button>
          </div>
        </header>

        {/* ================= 1. LOGIN SMARTBOARD ================= */}
        {screen === 'login' && (
          <section>
            <h1 className="sb-heading">Masuk sebagai guru</h1>
            <p className="sb-sub">
              Hubungkan layar SmartBoard kelas dengan akun guru tanpa mengetik ulang di depan siswa.
            </p>

            <div className="sb-login-grid">
              {/* Left QR Card */}
              <div className="sb-glass-card" style={{ display: 'flex', alignItems: 'center' }}>
                <div className="sb-qr-box">
                  <div className="sb-qr-white">
                    <QrCode size={112} color="#0b1d51" strokeWidth={1.7} />
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <span className="pill pill-pink" style={{ marginBottom: 8 }}>
                      Tautkan
                    </span>
                    <h2 style={{ margin: '0 0 8px', fontSize: 'clamp(17px, 1.5vw, 21px)' }}>
                      Pindai dari HP atau laptop
                    </h2>
                    <p
                      style={{
                        margin: '0 0 14px',
                        fontSize: 'clamp(12px, 0.95vw, 13.5px)',
                        color: 'rgba(255,255,255,0.75)',
                        lineHeight: 1.55,
                      }}
                    >
                      Buka dashboard guru, pilih Hubungkan SmartBoard, lalu pindai kode ini. Kata
                      sandi tidak perlu diketik di layar kelas.
                    </p>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
                      Atau masukkan kode:
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="sb-code-pill">{pairCode}</span>
                      <button
                        type="button"
                        className="sb-ghost-btn"
                        style={{ padding: '5px 8px' }}
                        onClick={() => {
                          setPairCode(generatePairCode())
                          setCodeTimer(60)
                        }}
                        title="Perbarui kode"
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.58)', marginTop: 6 }}>
                      Kode berganti setiap {codeTimer} detik.
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Login Form Card */}
              <form className="sb-glass-card" onSubmit={handleLoginSubmit}>
                <h2 style={{ margin: '0 0 18px', fontSize: 'clamp(17px, 1.5vw, 21px)' }}>
                  Masuk dengan akun
                </h2>

                <div className="field-group" style={{ marginBottom: 14 }}>
                  <label className="field-label" style={{ color: 'rgba(255,255,255,0.78)' }}>
                    Email guru
                  </label>
                  <input
                    type="email"
                    className="sb-dark-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@sekolah.sch.id"
                  />
                </div>

                <div className="field-group" style={{ marginBottom: 14 }}>
                  <label className="field-label" style={{ color: 'rgba(255,255,255,0.78)' }}>
                    Password
                  </label>
                  <input
                    type="password"
                    className="sb-dark-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 12.5,
                    color: 'rgba(255,255,255,0.8)',
                    marginBottom: 20,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={autoLogout}
                    onChange={(e) => setAutoLogout(e.target.checked)}
                    style={{ accentColor: '#ec4899', width: 15, height: 15 }}
                  />
                  Keluar otomatis setelah 15 menit tidak aktif
                </label>

                <button type="submit" className="btn-pink" style={{ width: '100%', padding: '12px' }}>
                  Masuk
                </button>
              </form>
            </div>
          </section>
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
                    color: 'rgba(255,255,255,0.75)',
                    marginBottom: 14,
                  }}
                >
                  Sesi siap dimainkan
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {GAME_TEMPLATES.map((tpl) => {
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
                                color: 'rgba(255,255,255,0.7)',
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
                  <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)', marginBottom: 6 }}>
                    Kelas aktif
                  </div>
                  <div style={{ fontSize: 'clamp(22px, 2vw, 28px)', fontWeight: 800 }}>
                    {activeKelas}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.7)', marginBottom: 14 }}>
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
                          borderBottom: '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{h.name}</span>
                        <span style={{ color: 'var(--pink-200)' }}>{h.when}</span>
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
                    <strong style={{ color: 'var(--pink-200)', marginRight: 8 }}>#{idx + 1}</strong>
                    {row.name}
                  </span>
                  <strong>{row.score} pts</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="button" className="sb-ghost-btn" onClick={() => setScreen('beranda')}>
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
                  <span className="pill" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>
                    {currentQ.kesulitan}
                  </span>
                </div>

                <h1 className="sb-question-text">{currentQ.teks}</h1>

                {revealed && (
                  <div
                    style={{
                      background: 'rgba(255, 255, 255, 0.12)',
                      border: '1px solid rgba(251, 207, 232, 0.4)',
                      borderRadius: 14,
                      padding: '10px 16px',
                      fontSize: 'clamp(12px, 1vw, 14px)',
                      color: 'var(--pink-100)',
                      maxWidth: '54ch',
                    }}
                  >
                    <strong>Kunci {currentQ.kunci}:</strong> {currentQ.pembahasan}
                  </div>
                )}
              </div>

              <div className="sb-options-grid">
                {[
                  { key: 'A', cls: 'sb-opt-a' },
                  { key: 'B', cls: 'sb-opt-b' },
                  { key: 'C', cls: 'sb-opt-c' },
                  { key: 'D', cls: 'sb-opt-d' },
                ].map(({ key, cls }) => {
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
                      className={`sb-option-tile ${cls} ${extraClass}`}
                      onClick={() => setRevealed(true)}
                    >
                      <span className="sb-opt-letter">{key}</span>
                      <span style={{ overflowWrap: 'anywhere' }}>{currentQ.opsi[key]}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right: Sisa waktu + Papan peringkat + Bottom Controls */}
            <aside className="sb-host-right">
              <div className="sb-timer-card">
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: 700 }}>
                  Sisa waktu
                </div>
                <div className="sb-timer-num">{timeLeft}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginBottom: 10 }}>
                  detik
                </div>
                <div
                  style={{
                    height: 7,
                    background: 'rgba(255,255,255,0.12)',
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
                <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.88)' }}>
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
                      <strong style={{ color: 'var(--pink-200)', marginRight: 8 }}>{idx + 1}</strong>
                      {row.name}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--pink-100)' }}>{row.score}</span>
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
