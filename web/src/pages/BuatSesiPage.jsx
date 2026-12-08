import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ClipboardList,
  Clock3,
  Gamepad2,
  MonitorPlay,
  Sparkles,
  Users,
} from 'lucide-react'
import { BAB_OPTIONS, GAME_TEMPLATES, KELAS_OPTIONS } from '../data/questionsData'

const SESSION_STATUS_LABELS = {
  ongoing: 'Berlangsung',
  scheduled: 'Terjadwal',
  completed: 'Selesai',
  draft: 'Draf',
}

function formatSchedule(value) {
  if (!value) return 'Belum dijadwalkan'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function BuatSesiPage({
  questions,
  quizzes = GAME_TEMPLATES,
  defaultMode = 'latihan',
  selectedQuizId,
  sessionToEdit,
  onBack,
  onSaveSession,
}) {
  const [nama, setNama] = useState(sessionToEdit?.nama || '')
  const [kelas, setKelas] = useState(sessionToEdit?.kelas || KELAS_OPTIONS[0])
  const [bab, setBab] = useState(sessionToEdit?.bab || BAB_OPTIONS[0])
  const [jumlahSoal, setJumlahSoal] = useState(sessionToEdit?.jumlahSoal || 10)
  const [templateId, setTemplateId] = useState(
    sessionToEdit?.quizId || selectedQuizId || quizzes[0]?.id || '',
  )
  const [mode, setMode] = useState(sessionToEdit?.mode || defaultMode)
  const [jadwal, setJadwal] = useState(sessionToEdit?.jadwal || '')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (!selectedQuizId) return
    setTemplateId(selectedQuizId)
    if (!sessionToEdit) {
      const selectedQuiz = quizzes.find((quiz) => quiz.id === selectedQuizId)
      if (selectedQuiz) setBab(selectedQuiz.chapterDefault)
    }
  }, [selectedQuizId, quizzes, sessionToEdit])

  const activeTemplate = quizzes.find((quiz) => quiz.id === templateId)
  const quizQuestions = questions.filter((question) => question.quizId === templateId)
  const otherQuestions = questions.filter((question) => question.quizId !== templateId)
  const questionPool = [...quizQuestions, ...otherQuestions]
  const requestedCount = Number(jumlahSoal) || 10
  const questionCount = questionPool.length
    ? Math.min(Math.max(10, requestedCount), questionPool.length)
    : 0

  const getSelectedQuestions = () => {
    const savedIds = sessionToEdit?.quizId === templateId &&
      Array.isArray(sessionToEdit.questionIds)
      ? sessionToEdit.questionIds
      : []
    const savedQuestions = savedIds
      .map((id) => questions.find((question) => question.id === id))
      .filter(Boolean)
    const savedQuestionIds = new Set(savedQuestions.map((question) => question.id))
    const availableQuestions = [
      ...savedQuestions,
      ...questionPool.filter((question) => !savedQuestionIds.has(question.id)),
    ]
    return availableQuestions.slice(0, questionCount)
  }

  const saveSession = (status, launch = false) => {
    if (!activeTemplate || !questionPool.length) {
      setFormError('Tambahkan soal ke kuis sebelum membuat sesi.')
      return
    }
    if (!nama.trim()) {
      setFormError('Isi nama sesi terlebih dahulu.')
      return
    }
    if (status === 'scheduled' && !jadwal) {
      setFormError('Pilih tanggal dan waktu untuk menjadwalkan sesi.')
      return
    }

    const selectedQuestions = getSelectedQuestions()
    if (!selectedQuestions.length) {
      setFormError('Tidak ada soal yang tersedia untuk sesi ini.')
      return
    }

    setFormError('')
    onSaveSession({
      id: sessionToEdit?.id || `session-${Date.now()}`,
      nama: nama.trim(),
      quizId: activeTemplate.id,
      kelas,
      bab,
      jadwal: status === 'draft' ? '' : jadwal,
      status,
      mode,
      jumlahSoal: selectedQuestions.length,
      questionIds: selectedQuestions.map((question) => question.id),
    }, launch)
  }

  const handleTemplateSelect = (quiz) => {
    setTemplateId(quiz.id)
    setBab(quiz.chapterDefault)
    setFormError('')
  }

  const statusLabel = sessionToEdit
    ? SESSION_STATUS_LABELS[sessionToEdit.status] || 'Draf'
    : 'Belum disimpan'

  if (!activeTemplate) {
    return (
      <div className="page-container session-editor-page">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali ke sesi game
        </button>
        <section className="session-editor-panel">
          <h1 className="page-title">Belum ada kuis</h1>
          <p>Buat kuis dan tambahkan soal sebelum membuat sesi game.</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page-container session-editor-page">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={16} /> Kembali ke sesi game
      </button>

      <header className="session-editor-header">
        <div>
          <div className="session-editor-eyebrow">
            <Sparkles size={13} />
            {sessionToEdit ? 'PENGATURAN SESI' : 'SESI GAME BARU'}
          </div>
          <h1 className="page-title">{sessionToEdit ? 'Edit sesi game' : 'Buat sesi game'}</h1>
          <p>
            {sessionToEdit
              ? `Sesuaikan detail untuk sesi “${sessionToEdit.nama}”.`
              : 'Tentukan kuis, kelas, jadwal, dan cara sesi dimainkan.'}
          </p>
        </div>
        <span className={`session-editor-status ${sessionToEdit ? `status-${sessionToEdit.status}` : ''}`}>
          {statusLabel}
        </span>
      </header>

      <div className="session-editor-layout">
        <div className="session-editor-main">
          <section className="session-editor-panel">
            <div className="session-editor-section-heading">
              <span className="session-editor-step">01</span>
              <div>
                <h2>Detail sesi</h2>
                <p>Identitas sesi dan kelas yang akan bermain.</p>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="session-name">Nama sesi</label>
              <input
                id="session-name"
                className="field-input"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                placeholder="Contoh: Kuis pemanasan Bab 3"
                maxLength={70}
              />
            </div>

            <div className="session-editor-fields">
              <div className="field-group">
                <label className="field-label" htmlFor="session-class">Kelas</label>
                <select
                  id="session-class"
                  className="field-select"
                  value={kelas}
                  onChange={(event) => setKelas(event.target.value)}
                >
                  {KELAS_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="session-chapter">Materi / bab</label>
                <select
                  id="session-chapter"
                  className="field-select"
                  value={bab}
                  onChange={(event) => setBab(event.target.value)}
                >
                  {BAB_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                  <option value="Semua Bab · Campuran">Semua Bab · Campuran</option>
                </select>
              </div>
            </div>
          </section>

          <section className="session-editor-panel">
            <div className="session-editor-section-heading">
              <span className="session-editor-step">02</span>
              <div>
                <h2>Pilih kuis</h2>
                <p>Kuis menentukan template game dan kumpulan soal sesi.</p>
              </div>
            </div>

            <div className="session-editor-quiz-grid">
              {quizzes.map((quiz) => {
                const isSelected = quiz.id === templateId
                const quizQuestionCount = questions.filter(
                  (question) => question.quizId === quiz.id,
                ).length
                return (
                  <button
                    key={quiz.id}
                    type="button"
                    className={`session-editor-quiz-card ${isSelected ? 'selected' : ''} quiz-${quiz.accent || 'gradient'}`}
                    onClick={() => handleTemplateSelect(quiz)}
                  >
                    <span className="session-editor-quiz-top">
                      <span className="session-editor-quiz-icon"><Gamepad2 size={17} /></span>
                      {isSelected && <span className="session-editor-selected"><Check size={13} /></span>}
                    </span>
                    <strong>{quiz.name}</strong>
                    <span className="session-editor-quiz-description">{quiz.shortDesc}</span>
                    <span className="session-editor-quiz-count">
                      <ClipboardList size={13} /> {quizQuestionCount} soal tersedia
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="session-editor-panel">
            <div className="session-editor-section-heading">
              <span className="session-editor-step">03</span>
              <div>
                <h2>Mode permainan</h2>
                <p>Pilih alur bermain yang sesuai dengan kegiatan kelas.</p>
              </div>
            </div>

            <div className="session-editor-mode-grid">
              <button
                type="button"
                className={`session-editor-mode-card ${mode === 'latihan' ? 'selected' : ''}`}
                onClick={() => setMode('latihan')}
              >
                <span className="session-editor-mode-icon practice"><Users size={18} /></span>
                <span><strong>Latihan</strong><small>Semua siswa bermain sampai akhir.</small></span>
                {mode === 'latihan' && <Check size={16} />}
              </button>
              <button
                type="button"
                className={`session-editor-mode-card ${mode === 'arena' ? 'selected' : ''}`}
                onClick={() => setMode('arena')}
              >
                <span className="session-editor-mode-icon arena"><Sparkles size={18} /></span>
                <span><strong>Arena</strong><small>Mode kompetitif dengan eliminasi.</small></span>
                {mode === 'arena' && <Check size={16} />}
              </button>
            </div>
          </section>
        </div>

        <aside className="session-editor-aside">
          <section className="session-editor-panel session-editor-settings">
            <div className="session-editor-section-heading compact">
              <span className="session-editor-step"><Clock3 size={15} /></span>
              <div>
                <h2>Atur sesi</h2>
                <p>Jumlah soal dan waktu pelaksanaan.</p>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="session-question-count">Jumlah soal</label>
              <input
                id="session-question-count"
                type="number"
                min={Math.min(10, questionPool.length || 10)}
                max={questionPool.length || 10}
                className="field-input"
                value={jumlahSoal}
                onChange={(event) => setJumlahSoal(event.target.value)}
              />
              <div className="session-editor-presets">
                {[10, 12, 15, 20].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={questionPool.length > 0 && questionPool.length < preset}
                    className={Number(jumlahSoal) === preset ? 'active' : ''}
                    onClick={() => setJumlahSoal(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <span className="session-editor-help">
                {questionPool.length} soal tersedia dari bank soal.
              </span>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="session-schedule">Tanggal dan waktu</label>
              <input
                id="session-schedule"
                type="datetime-local"
                className="field-input"
                value={jadwal}
                onChange={(event) => setJadwal(event.target.value)}
              />
              <span className="session-editor-help">Kosongkan jika sesi belum dijadwalkan.</span>
            </div>
          </section>

          <section className={`session-editor-preview quiz-${activeTemplate.accent || 'gradient'}`}>
            <div className="session-editor-preview-label"><Sparkles size={13} /> RINGKASAN</div>
            <h2>{nama.trim() || 'Nama sesi game'}</h2>
            <p>{activeTemplate.name} · {mode === 'arena' ? 'Arena' : 'Latihan'}</p>
            <div className="session-editor-preview-row">
              <Users size={15} /><span>{kelas}</span>
            </div>
            <div className="session-editor-preview-row">
              <CalendarDays size={15} /><span>{formatSchedule(jadwal)}</span>
            </div>
            <div className="session-editor-preview-row">
              <ClipboardList size={15} /><span>{questionCount} soal · {bab}</span>
            </div>
          </section>
        </aside>
      </div>

      {formError && <p className="session-editor-error" role="alert">{formError}</p>}

      <footer className="session-editor-footer">
        <button type="button" className="btn-outline" onClick={onBack}>
          Batal
        </button>
        <div>
          {!sessionToEdit && (
            <button type="button" className="btn-outline" onClick={() => saveSession('draft')}>
              Simpan draf
            </button>
          )}
          {(!sessionToEdit || sessionToEdit.status !== 'scheduled') && (
            <button type="button" className="btn-outline" onClick={() => saveSession('scheduled')}>
              Jadwalkan
            </button>
          )}
          <button
            type="button"
            className={sessionToEdit ? 'btn-primary-blue' : 'btn-pink'}
            onClick={() => saveSession(sessionToEdit ? sessionToEdit.status : 'ongoing', true)}
          >
            <MonitorPlay size={16} />
            {sessionToEdit ? 'Simpan & mulai' : 'Mulai di SmartBoard'}
          </button>
          {sessionToEdit && (
            <button type="button" className="btn-primary-blue" onClick={() => saveSession(sessionToEdit.status)}>
              Simpan perubahan
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
