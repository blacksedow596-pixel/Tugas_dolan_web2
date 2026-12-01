import React, { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Star,
  BookMarked,
  Bell,
  AlertCircle,
  Monitor,
  Play,
  Plus,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
} from 'lucide-react'
import { GAME_TEMPLATES } from '../data/questionsData'

export default function DashboardPage({
  questions,
  onNavigate,
  onSelectQuizForSession,
  onQuickPlayQuiz,
  onAddQuestionForQuiz,
}) {
  // Secara default tampilkan pratinjau soal di setiap kuis, bisa expand semua 10+ soal
  const [expandedQuiz, setExpandedQuiz] = useState({
    'speed-clash': false,
    'territory-grid': false,
    'coin-wager': false,
  })
  const [acceptedCollabs, setAcceptedCollabs] = useState({
    gm: false,
    gp: false,
  })

  const totalSoal = questions.length
  const reviewedCount = questions.filter((q) => q.reviewed).length
  const hotsCount = questions.filter((q) =>
    ['C4', 'C5', 'C6'].some((lvl) => q.bloom.startsWith(lvl))
  ).length

  const reviewedPct = totalSoal ? Math.round((reviewedCount / totalSoal) * 100) : 0
  const hotsPct = totalSoal ? Math.round((hotsCount / totalSoal) * 100) : 0

  const toggleExpand = (quizId) => {
    setExpandedQuiz((prev) => ({ ...prev, [quizId]: !prev[quizId] }))
  }

  return (
    <div className="dashboard-grid">
      {/* ================= CENTER COLUMN ================= */}
      <div className="dashboard-center">
        {/* HERO CARD */}
        <section className="hero-card">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <Sparkles size={13} />
              Dashboard Bank Soal · React SPA
            </div>
            <h1 className="hero-title">Ubah bab jadi arena kelas</h1>
            <p className="hero-subtitle">
              Kelola {totalSoal} soal interaktif across 3 template kuis game. Setiap kuis
              berisi 10+ soal siap tampil ke SmartBoard.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary-blue"
                onClick={() => onNavigate('buat-sesi')}
              >
                <span>Buat sesi game</span>
                <span className="hero-circle-arrow">
                  <ArrowRight size={14} />
                </span>
              </button>
              <button
                type="button"
                className="btn-soft-pink"
                onClick={() => onNavigate('tambah-soal')}
              >
                <Plus size={15} />
                Tambah soal
              </button>
            </div>
          </div>

          {/* Tilted 3x3 Tiles matching screenshot in Deep Blue, White & Pink */}
          <div className="arena-tiles-wrap" aria-hidden="true">
            <div className="arena-tiles">
              <div className="arena-tile tile-blue">A</div>
              <div className="arena-tile tile-white" />
              <div className="arena-tile tile-pink">B</div>
              <div className="arena-tile tile-white" />
              <div className="arena-tile tile-deep">★</div>
              <div className="arena-tile tile-pink-soft" />
              <div className="arena-tile tile-pink">C</div>
              <div className="arena-tile tile-blue" />
              <div className="arena-tile tile-deep">D</div>
            </div>
          </div>
        </section>

        {/* 3 STAT CARDS */}
        <section className="stats-row">
          <div className="stat-card">
            <div className="stat-icon blue">
              <BookMarked size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div className="stat-label">Bank soal</div>
              <div className="stat-sub">Semua bab aktif</div>
              <div className="stat-progress-track">
                <div className="stat-progress-fill fill-blue" style={{ width: '92%' }} />
              </div>
              <div className="stat-meta">{totalSoal} soal tersedia</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon pink">
              <CheckCircle2 size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div className="stat-label">Sudah direview</div>
              <div className="stat-sub">Siap dipakai di game</div>
              <div className="stat-progress-track">
                <div
                  className="stat-progress-fill fill-pink"
                  style={{ width: `${reviewedPct}%` }}
                />
              </div>
              <div className="stat-meta">
                {reviewedCount} dari {totalSoal} soal ({reviewedPct}%)
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon navy">
              <Star size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <div className="stat-label">Soal HOTS</div>
              <div className="stat-sub">Level C4–C6</div>
              <div className="stat-progress-track">
                <div
                  className="stat-progress-fill fill-blue"
                  style={{ width: `${hotsPct}%` }}
                />
              </div>
              <div className="stat-meta">
                {hotsCount} soal penalaran ({hotsPct}%)
              </div>
            </div>
          </div>
        </section>

        {/* SOAL GAME ADA SOAL DI SETIAP KUIS */}
        <section>
          <div className="section-header" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="section-title">Kuis & Soal Game</h2>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Setiap template game memiliki 10+ soal aktif yang bisa langsung dimainkan atau diedit.
              </span>
            </div>
            <button
              type="button"
              className="btn-outline"
              onClick={() => onNavigate('tambah-soal')}
            >
              <Layers size={15} />
              Lihat semua {totalSoal} soal
            </button>
          </div>

          <div className="quiz-card-list">
            {GAME_TEMPLATES.map((tpl) => {
              const quizQuestions = questions.filter((q) => q.quizId === tpl.id)
              const isExpanded = expandedQuiz[tpl.id]
              const visibleQuestions = isExpanded
                ? quizQuestions
                : quizQuestions.slice(0, 4)

              return (
                <article key={tpl.id} className="quiz-card">
                  <div className="quiz-card-top">
                    <div className="quiz-card-left">
                      <div className={`quiz-code-badge badge-${tpl.accent}`}>
                        {tpl.code}
                      </div>
                      <div>
                        <div className="quiz-title-row">
                          <h3 className="quiz-name">{tpl.name}</h3>
                          <span className="pill pill-pink">
                            {quizQuestions.length} Soal
                          </span>
                          <span className="pill pill-blue">{tpl.chapterDefault}</span>
                        </div>
                        <p className="quiz-desc">{tpl.shortDesc}</p>
                      </div>
                    </div>

                    <div className="quiz-actions">
                      <button
                        type="button"
                        className="btn-soft-pink"
                        onClick={() => onAddQuestionForQuiz(tpl.id)}
                      >
                        <Plus size={14} />
                        Soal
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => onQuickPlayQuiz(tpl.id)}
                      >
                        <Play size={14} />
                        Main ({quizQuestions.length})
                      </button>
                      <button
                        type="button"
                        className="btn-primary-blue"
                        style={{ padding: '9px 16px', fontSize: 13 }}
                        onClick={() => onSelectQuizForSession(tpl.id)}
                      >
                        Pakai
                      </button>
                    </div>
                  </div>

                  {/* Daftar Soal di Dalam Kuis */}
                  <div className="quiz-questions-box">
                    <div className="quiz-questions-header">
                      <span className="quiz-questions-label">
                        Daftar soal di kuis {tpl.name} ({quizQuestions.length} soal)
                      </span>
                      {quizQuestions.length > 4 && (
                        <button
                          type="button"
                          className="back-link"
                          style={{ marginBottom: 0, fontSize: 12 }}
                          onClick={() => toggleExpand(tpl.id)}
                        >
                          {isExpanded ? (
                            <>
                              Ringkas daftar <ChevronUp size={15} />
                            </>
                          ) : (
                            <>
                              Tampilkan semua {quizQuestions.length} soal{' '}
                              <ChevronDown size={15} />
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="mini-question-list">
                      {visibleQuestions.map((q, idx) => (
                        <div key={q.id} className="mini-question-item">
                          <div className="mini-q-top">
                            <span className="mini-q-num">Soal #{idx + 1}</span>
                            <span style={{ color: 'var(--deep-blue-700)' }}>
                              {q.bloom.split(' · ')[0]} · {q.kesulitan}
                            </span>
                          </div>
                          <div className="mini-q-text">{q.teks}</div>
                          <div className="mini-q-key">
                            <span>
                              Kunci: <strong style={{ color: 'var(--pink-600)' }}>{q.kunci}. {q.opsi[q.kunci]}</strong>
                            </span>
                            <span>{q.durasi} dtk</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>

      {/* ================= RIGHT PANEL ================= */}
      <aside className="dashboard-right">
        {/* Notifikasi */}
        <div className="side-panel-card">
          <h3 className="side-panel-title">
            <span>Notifikasi</span>
            <span className="pill pill-pink">3 baru</span>
          </h3>
          <div className="notif-list">
            <div className="notif-item">
              <div className="notif-icon blue" style={{ background: 'var(--deep-blue-100)', color: 'var(--deep-blue-800)' }}>
                <CheckCircle2 size={17} />
              </div>
              <div>
                <div className="notif-title">Sesi selesai</div>
                <div className="notif-sub">Speed Clash · XI IPA 2 (12 soal)</div>
              </div>
            </div>

            <div className="notif-item pink-tint">
              <div className="notif-icon" style={{ background: 'var(--pink-100)', color: 'var(--pink-600)' }}>
                <AlertCircle size={17} />
              </div>
              <div>
                <div className="notif-title">
                  {totalSoal - reviewedCount} soal perlu review
                </div>
                <div className="notif-sub">Hasil import bank soal Bab 2 & 3</div>
              </div>
            </div>

            <div className="notif-item">
              <div className="notif-icon" style={{ background: 'var(--deep-blue-900)', color: 'var(--white)' }}>
                <Monitor size={17} />
              </div>
              <div>
                <div className="notif-title">SmartBoard terhubung</div>
                <div className="notif-sub">Ruang 10 IPA 1 · Siap tampil</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tips hari ini */}
        <div className="side-panel-card">
          <h3 className="side-panel-title">
            <span>Tips hari ini</span>
            <Bell size={15} color="var(--pink-500)" />
          </h3>
          <div className="tips-box">
            <div className="tips-play">
              <Play size={18} fill="currentColor" />
            </div>
            <div>
              <div className="tips-title">Campur level Bloom</div>
              <div className="tips-desc">
                Sisipkan soal C1–C2 di awal kuis 10+ soal agar siswa percaya diri menjawab cepat sebelum masuk soal HOTS.
              </div>
            </div>
          </div>
        </div>

        {/* Ajakan berbagi soal */}
        <div className="side-panel-card">
          <h3 className="side-panel-title">
            <span>Ajakan berbagi soal</span>
            <span className="pill pill-blue">MGMP</span>
          </h3>
          <div className="collab-list">
            <div className="collab-item">
              <div className="collab-avatar pink">GM</div>
              <div className="collab-info">
                <div className="collab-role">[Guru Matematika]</div>
                <div className="collab-desc">Mengajak menyusun soal Bab 4: Peluang</div>
              </div>
              <button
                type="button"
                className={`collab-btn ${acceptedCollabs.gm ? 'accepted' : ''}`}
                onClick={() =>
                  setAcceptedCollabs((p) => ({ ...p, gm: !p.gm }))
                }
              >
                {acceptedCollabs.gm ? 'Diterima' : 'Terima'}
              </button>
            </div>

            <div className="collab-item">
              <div className="collab-avatar blue">GF</div>
              <div className="collab-info">
                <div className="collab-role">[Guru Fisika]</div>
                <div className="collab-desc">Mengajak menyusun soal Bab 2: Gerak</div>
              </div>
              <button
                type="button"
                className={`collab-btn ${acceptedCollabs.gp ? 'accepted' : ''}`}
                onClick={() =>
                  setAcceptedCollabs((p) => ({ ...p, gp: !p.gp }))
                }
              >
                {acceptedCollabs.gp ? 'Diterima' : 'Terima'}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
