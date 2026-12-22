import React, { useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Star,
  BookMarked,
  Plus,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
  Pencil,
  Archive,
  ArchiveRestore,
  Search,
} from 'lucide-react'

export default function DashboardPage({
  questions,
  quizzes,
  onNavigate,
  onSelectQuizForSession,
  onAddQuestionForQuiz,
  onEditQuiz,
  onDeleteQuiz,
  onRestoreQuiz,
}) {
  // Tampilkan pratinjau soal tiap kuis; daftar lengkap bisa dibuka sesuai kebutuhan.
  const [expandedQuiz, setExpandedQuiz] = useState({})
  const [archiveFilter, setArchiveFilter] = useState('aktif') // 'aktif' | 'arsip' | 'semua'
  const [searchQuiz, setSearchQuiz] = useState('')
  const [mapelFilter, setMapelFilter] = useState('all')
  const [kelasFilter, setKelasFilter] = useState('all')

  const activeQuizzes = quizzes.filter((q) => !q.diarsipkan)
  const archivedQuizzes = quizzes.filter((q) => q.diarsipkan)
  const baseQuizzes =
    archiveFilter === 'arsip'
      ? archivedQuizzes
      : archiveFilter === 'semua'
        ? quizzes
        : activeQuizzes

  const mapelOptions = [...new Set(quizzes.map((q) => q.mapel).filter(Boolean))]
  const kelasOptions = [...new Set(quizzes.map((q) => q.kelasSasaran).filter(Boolean))]
  const query = searchQuiz.trim().toLowerCase()
  const visibleQuizzes = baseQuizzes.filter((q) => {
    const matchSearch =
      !query ||
      String(q.name || '').toLowerCase().includes(query) ||
      String(q.mapel || '').toLowerCase().includes(query) ||
      String(q.chapterDefault || '').toLowerCase().includes(query)
    const matchMapel = mapelFilter === 'all' || q.mapel === mapelFilter
    const matchKelas = kelasFilter === 'all' || q.kelasSasaran === kelasFilter
    return matchSearch && matchMapel && matchKelas
  })

  const activeQuizIds = new Set(activeQuizzes.map((q) => q.id))
  const activeQuestions = questions.filter((q) => activeQuizIds.has(q.quizId))
  const totalSoal = activeQuestions.length
  const reviewedCount = activeQuestions.filter((q) => q.reviewed).length
  const hotsCount = activeQuestions.filter((q) =>
    ['C4', 'C5', 'C6'].some((lvl) => q.bloom.startsWith(lvl))
  ).length

  const reviewedPct = totalSoal ? Math.round((reviewedCount / totalSoal) * 100) : 0
  const hotsPct = totalSoal ? Math.round((hotsCount / totalSoal) * 100) : 0

  const toggleExpand = (quizId) => {
    setExpandedQuiz((prev) => ({ ...prev, [quizId]: !prev[quizId] }))
  }

  return (
    <div className="dashboard-grid bank-dashboard-grid">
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
            Kelola {totalSoal} soal aktif dalam {activeQuizzes.length} bank soal game ({archivedQuizzes.length} diarsipkan). Tambah dan
            susun soal untuk dimainkan di kelas.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary-blue"
                onClick={() => onNavigate('buat-kuis')}
              >
                <span>Buat kuis baru</span>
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
          <div className="section-header" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 className="section-title">Kuis & Soal Game</h2>
              <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                Bank soal tidak dihapus agar riwayat tetap aman — gunakan arsip & pulihkan.
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`session-filter-chip ${archiveFilter === 'aktif' ? 'active' : ''}`}
                onClick={() => setArchiveFilter('aktif')}
              >
                Aktif ({activeQuizzes.length})
              </button>
              <button
                type="button"
                className={`session-filter-chip ${archiveFilter === 'arsip' ? 'active' : ''}`}
                onClick={() => setArchiveFilter('arsip')}
              >
                Diarsipkan ({archivedQuizzes.length})
              </button>
              <button
                type="button"
                className={`session-filter-chip ${archiveFilter === 'semua' ? 'active' : ''}`}
                onClick={() => setArchiveFilter('semua')}
              >
                Semua ({quizzes.length})
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate('tambah-soal')}
              >
                <Layers size={15} />
                Lihat semua {totalSoal} soal
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <div style={{ position: 'relative', flex: '1 1 220px', minWidth: 180 }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-soft)',
                }}
              />
              <input
                type="text"
                className="field-input"
                style={{ paddingLeft: 36 }}
                placeholder="Cari judul kuis, mapel, atau bab..."
                value={searchQuiz}
                onChange={(e) => setSearchQuiz(e.target.value)}
                aria-label="Cari kuis"
              />
            </div>
            <select
              className="field-select"
              style={{ width: 'auto', minWidth: 140 }}
              value={mapelFilter}
              onChange={(e) => setMapelFilter(e.target.value)}
              aria-label="Filter mapel"
            >
              <option value="all">Semua mapel</option>
              {mapelOptions.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select
              className="field-select"
              style={{ width: 'auto', minWidth: 120 }}
              value={kelasFilter}
              onChange={(e) => setKelasFilter(e.target.value)}
              aria-label="Filter kelas"
            >
              <option value="all">Semua kelas</option>
              {kelasOptions.map((k) => (
                <option key={k} value={k}>Kelas {k}</option>
              ))}
            </select>
          </div>

          <div className="quiz-card-list">
            {visibleQuizzes.map((tpl) => {
              const quizQuestions = questions.filter((q) => q.quizId === tpl.id)
              const isExpanded = expandedQuiz[tpl.id]
              const visibleQuestions = isExpanded
                ? quizQuestions
                : quizQuestions.slice(0, 4)

              return (
                <article
                  key={tpl.id}
                  className="quiz-card"
                  style={tpl.diarsipkan ? { opacity: 0.78 } : undefined}
                >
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
                          {tpl.diarsipkan && (
                            <span
                              className="pill"
                              style={{ background: '#EEF0F3', color: '#4B5563' }}
                            >
                              Diarsipkan
                            </span>
                          )}
                        </div>
                        <p className="quiz-desc">{tpl.shortDesc}</p>
                      </div>
                    </div>

                    <div className="quiz-actions">
                      {!tpl.diarsipkan && (
                        <>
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
                            onClick={() => onEditQuiz(tpl.id)}
                          >
                            <Pencil size={14} />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => onDeleteQuiz(tpl.id)}
                          >
                            <Archive size={14} />
                            Arsipkan
                          </button>
                          <button
                            type="button"
                            className="btn-primary-blue"
                            style={{ padding: '9px 16px', fontSize: 13 }}
                            onClick={() => onSelectQuizForSession(tpl.id)}
                          >
                            Pakai
                          </button>
                        </>
                      )}
                      {tpl.diarsipkan && (
                        <button
                          type="button"
                          className="btn-primary-blue"
                          style={{ padding: '9px 16px', fontSize: 13 }}
                          onClick={() => onRestoreQuiz?.(tpl.id)}
                        >
                          <ArchiveRestore size={14} />
                          Pulihkan
                        </button>
                      )}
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
            {visibleQuizzes.length === 0 && (
              <div className="form-card" style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  {query || mapelFilter !== 'all' || kelasFilter !== 'all'
                    ? 'Tidak ada kuis yang cocok dengan pencarian atau filter.'
                    : archiveFilter === 'arsip'
                      ? 'Belum ada kuis yang diarsipkan.'
                      : 'Belum ada kuis. Buat kuis baru untuk mulai menambahkan soal.'}
                </p>
                {archiveFilter !== 'arsip' && (
                  <button
                    type="button"
                    className="btn-primary-blue"
                    onClick={() => onNavigate('buat-kuis')}
                  >
                    <Plus size={15} />
                    Buat kuis baru
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
