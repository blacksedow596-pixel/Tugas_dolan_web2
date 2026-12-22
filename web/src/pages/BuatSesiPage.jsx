import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ClipboardList,
  Clock3,
  Gamepad2,
  Grid3X3,
  MonitorPlay,
  Sparkles,
  Timer,
  Users,
  Zap,
} from 'lucide-react'
import { ambilDaftarKelas } from '../services/api.js'

const SESSION_STATUS_LABELS = {
  ongoing: 'Berlangsung',
  scheduled: 'Terjadwal',
  completed: 'Selesai',
  draft: 'Draf',
}

const TEMPLATE_OPTIONS = [
  {
    id: 'speed_clash',
    nama: 'Speed Clash',
    desc: 'Adu cepat menjawab, poin untuk yang tercepat dan benar.',
    icon: Zap,
  },
  {
    id: 'rebut_sawah',
    nama: 'Rebut Sawah',
    desc: 'Tim merebut petak di papan 5×5 dengan menjawab benar.',
    icon: Grid3X3,
  },
]

const TIMER_PRESETS = [15, 20, 30, 45, 60]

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
  quizzes = [],
  classes: classesProp,
  defaultMode = 'latihan',
  defaultDuration = '',
  selectedQuizId,
  sessionToEdit,
  onBack,
  onSaveSession,
}) {
  const activeQuizzes = quizzes.filter(
    (quiz) => !quiz.diarsipkan || quiz.id === sessionToEdit?.quizId,
  )
  const [classes, setClasses] = useState(Array.isArray(classesProp) ? classesProp : [])
  const [loadingClasses, setLoadingClasses] = useState(!Array.isArray(classesProp) || classesProp.length === 0)

  const [nama, setNama] = useState(sessionToEdit?.nama || '')
  const [kelasId, setKelasId] = useState(
    sessionToEdit?.kelasId ? String(sessionToEdit.kelasId) : classesProp?.[0]?.id ? String(classesProp[0].id) : '',
  )
  const [quizId, setQuizId] = useState(
    sessionToEdit?.quizId || selectedQuizId || activeQuizzes[0]?.id || '',
  )
  const [template, setTemplate] = useState(
    sessionToEdit?.template === 'rebut_sawah' ? 'rebut_sawah' : 'speed_clash',
  )
  const [mode, setMode] = useState(sessionToEdit?.mode || defaultMode)
  const [jumlahSoal, setJumlahSoal] = useState(sessionToEdit?.jumlahSoal || 10)
  const [durasiDetik, setDurasiDetik] = useState(
    sessionToEdit?.durasiDetik
      ? String(sessionToEdit.durasiDetik)
      : defaultDuration
        ? String(defaultDuration)
        : '',
  )
  const [jadwal, setJadwal] = useState(sessionToEdit?.jadwal || '')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    let active = true
    async function loadClasses() {
      try {
        const rows = await ambilDaftarKelas()
        if (!active) return
        setClasses(rows || [])
        if (!kelasId && rows?.[0]?.id) {
          setKelasId(String(rows[0].id))
        }
      } catch {
        // biarkan fallback jika offline
      } finally {
        if (active) setLoadingClasses(false)
      }
    }
    loadClasses()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!selectedQuizId || sessionToEdit) return
    setQuizId(selectedQuizId)
  }, [selectedQuizId, sessionToEdit])

  const activeQuiz = activeQuizzes.find((quiz) => quiz.id === quizId) || activeQuizzes[0]
  const quizQuestions = questions.filter((question) => question.quizId === activeQuiz?.id)
  const maxQuestions = quizQuestions.length || activeQuiz?.jumlahSoal || 0
  const selectedClass = classes.find((k) => String(k.id) === String(kelasId))

  useEffect(() => {
    if (!sessionToEdit && maxQuestions > 0 && Number(jumlahSoal) > maxQuestions) {
      setJumlahSoal(maxQuestions)
    }
  }, [maxQuestions, sessionToEdit, jumlahSoal])

  const saveSession = async (status, launch = false) => {
    if (saving) return
    if (!activeQuiz) {
      setFormError('Pilih kuis terlebih dahulu.')
      return
    }
    if (maxQuestions === 0) {
      setFormError('Kuis ini belum memiliki soal. Tambahkan soal terlebih dahulu.')
      return
    }
    if (!nama.trim()) {
      setFormError('Isi nama sesi terlebih dahulu.')
      return
    }
    if (!kelasId) {
      setFormError('Pilih kelas untuk sesi ini.')
      return
    }
    const countNum = Number(jumlahSoal)
    if (!Number.isInteger(countNum) || countNum < 1) {
      setFormError('Jumlah soal harus bilangan bulat minimal 1.')
      return
    }
    if (countNum > maxQuestions) {
      setFormError(`Kuis ini hanya memiliki ${maxQuestions} soal.`)
      return
    }

    let parsedDurasi = null
    if (String(durasiDetik).trim() !== '') {
      parsedDurasi = Number(durasiDetik)
      if (!Number.isInteger(parsedDurasi) || parsedDurasi < 5 || parsedDurasi > 300) {
        setFormError('Waktu per soal harus antara 5 sampai 300 detik (atau kosongkan untuk mengikuti soal).')
        return
      }
    }

    if (status === 'scheduled' && !jadwal) {
      setFormError('Pilih tanggal dan waktu untuk menjadwalkan sesi.')
      return
    }

    setFormError('')
    setSaving(true)
    try {
      await onSaveSession(
        {
          id: sessionToEdit?.id || `session-${Date.now()}`,
          nama: nama.trim(),
          quizId: activeQuiz.id,
          kelasId: Number(kelasId),
          kelas: selectedClass?.nama || sessionToEdit?.kelas || '',
          bab: activeQuiz.chapterDefault || activeQuiz.name,
          template,
          mode,
          jumlahSoal: countNum,
          durasiDetik: parsedDurasi,
          jadwal: status === 'draft' ? '' : jadwal,
          status,
        },
        launch,
      )
    } finally {
      setSaving(false)
    }
  }

  const handleQuizSelect = (quiz) => {
    setQuizId(quiz.id)
    const count = questions.filter((q) => q.quizId === quiz.id).length || quiz.jumlahSoal || 0
    if (count > 0) setJumlahSoal(Math.min(10, count))
    if (!nama.trim()) setNama(`Sesi ${quiz.name}`)
    setFormError('')
  }

  const statusLabel = sessionToEdit
    ? SESSION_STATUS_LABELS[sessionToEdit.status] || 'Draf'
    : 'Belum disimpan'

  if (!activeQuiz) {
    return (
      <div className="page-container session-editor-page">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali ke sesi game
        </button>
        <section className="session-editor-panel">
          <h1 className="page-title">Belum ada bank soal aktif</h1>
          <p>Buat kuis baru atau pulihkan bank soal dari arsip sebelum membuat sesi game.</p>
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
              ? `Sesuaikan detail, template, dan durasi soal untuk sesi “${sessionToEdit.nama}”.`
              : 'Tentukan bank soal, kelas, template game (termasuk Rebut Sawah), dan waktu per soal.'}
          </p>
        </div>
        <span className={`session-editor-status ${sessionToEdit ? `status-${sessionToEdit.status}` : ''}`}>
          {statusLabel}
        </span>
      </header>

      <div className="session-editor-layout">
        <div className="session-editor-main">
          {/* 01. Detail sesi */}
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
                placeholder="Contoh: Rebut Sawah Bab 3"
                maxLength={100}
              />
            </div>

            <div className="session-editor-fields">
              <div className="field-group">
                <label className="field-label" htmlFor="session-class">Kelas</label>
                <select
                  id="session-class"
                  className="field-select"
                  value={kelasId}
                  onChange={(event) => setKelasId(event.target.value)}
                  disabled={loadingClasses}
                >
                  <option value="">{loadingClasses ? 'Memuat kelas…' : 'Pilih kelas…'}</option>
                  {classes.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama} ({k.jumlahSiswa ?? 0} siswa)
                    </option>
                  ))}
                </select>
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="session-schedule-inline">Jadwal (opsional)</label>
                <input
                  id="session-schedule-inline"
                  type="datetime-local"
                  className="field-input"
                  value={jadwal}
                  onChange={(event) => setJadwal(event.target.value)}
                />
              </div>
            </div>
          </section>

          {/* 02. Pilih Bank Soal / Kuis */}
          <section className="session-editor-panel">
            <div className="session-editor-section-heading">
              <span className="session-editor-step">02</span>
              <div>
                <h2>Pilih kuis (Bank Soal)</h2>
                <p>Hanya bank soal aktif yang ditampilkan.</p>
              </div>
            </div>

            <div className="session-editor-quiz-grid">
              {activeQuizzes.map((quiz) => {
                const isSelected = quiz.id === activeQuiz.id
                const quizQuestionCount =
                  questions.filter((question) => question.quizId === quiz.id).length ||
                  quiz.jumlahSoal ||
                  0
                return (
                  <button
                    key={quiz.id}
                    type="button"
                    disabled={quizQuestionCount === 0 && !isSelected}
                    className={`session-editor-quiz-card ${isSelected ? 'selected' : ''} quiz-${quiz.accent || 'gradient'}`}
                    onClick={() => handleQuizSelect(quiz)}
                  >
                    <span className="session-editor-quiz-top">
                      <span className="session-editor-quiz-icon"><Gamepad2 size={17} /></span>
                      {isSelected && <span className="session-editor-selected"><Check size={13} /></span>}
                    </span>
                    <strong>{quiz.name}</strong>
                    <span className="session-editor-quiz-description">{quiz.shortDesc}</span>
                    <span className="session-editor-quiz-count">
                      <ClipboardList size={13} />{' '}
                      {quizQuestionCount === 0 ? 'Belum ada soal' : `${quizQuestionCount} soal tersedia`}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 03. Template Game (Speed Clash & Rebut Sawah) */}
          <section className="session-editor-panel">
            <div className="session-editor-section-heading">
              <span className="session-editor-step">03</span>
              <div>
                <h2>Template game</h2>
                <p>Pilih Speed Clash atau Rebut Sawah (papan petak 5×5 antar tim).</p>
              </div>
            </div>

            <div className="session-editor-mode-grid">
              {TEMPLATE_OPTIONS.map((tpl) => {
                const Icon = tpl.icon
                const isSelected = template === tpl.id
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`session-editor-mode-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setTemplate(tpl.id)}
                  >
                    <span className={`session-editor-mode-icon ${tpl.id === 'rebut_sawah' ? 'arena' : 'practice'}`}>
                      <Icon size={18} />
                    </span>
                    <span>
                      <strong>{tpl.nama}</strong>
                      <small>{tpl.desc}</small>
                    </span>
                    {isSelected && <Check size={16} />}
                  </button>
                )
              })}
            </div>
          </section>

          {/* 04. Mode permainan */}
          <section className="session-editor-panel">
            <div className="session-editor-section-heading">
              <span className="session-editor-step">04</span>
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
                <span><strong>Latihan</strong><small>Tanpa eliminasi, fokus belajar.</small></span>
                {mode === 'latihan' && <Check size={16} />}
              </button>
              <button
                type="button"
                className={`session-editor-mode-card ${mode === 'arena' ? 'selected' : ''}`}
                onClick={() => setMode('arena')}
              >
                <span className="session-editor-mode-icon arena"><Sparkles size={18} /></span>
                <span><strong>Arena</strong><small>Kompetisi penuh antar tim.</small></span>
                {mode === 'arena' && <Check size={16} />}
              </button>
            </div>
          </section>
        </div>

        {/* ASIDE: Jumlah soal, Waktu per soal (detik), Ringkasan */}
        <aside className="session-editor-aside">
          <section className="session-editor-panel session-editor-settings">
            <div className="session-editor-section-heading compact">
              <span className="session-editor-step"><Clock3 size={15} /></span>
              <div>
                <h2>Atur soal & waktu</h2>
                <p>Jumlah soal dan detik per soal saat bermain.</p>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="session-question-count">Jumlah soal</label>
              <input
                id="session-question-count"
                type="number"
                min={1}
                max={maxQuestions || 100}
                className="field-input"
                value={jumlahSoal}
                onChange={(event) => setJumlahSoal(event.target.value)}
              />
              <span className="session-editor-help">
                Maksimal {maxQuestions} soal dari kuis ini.
              </span>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="session-duration">
                <Timer size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Waktu per soal (detik)
              </label>
              <input
                id="session-duration"
                type="number"
                min={5}
                max={300}
                placeholder="Ikuti durasi tiap soal"
                className="field-input"
                value={durasiDetik}
                onChange={(event) => setDurasiDetik(event.target.value)}
              />
              <div className="session-editor-presets">
                <button
                  type="button"
                  className={String(durasiDetik).trim() === '' ? 'active' : ''}
                  onClick={() => setDurasiDetik('')}
                >
                  Default
                </button>
                {TIMER_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={Number(durasiDetik) === preset ? 'active' : ''}
                    onClick={() => setDurasiDetik(String(preset))}
                  >
                    {preset}s
                  </button>
                ))}
              </div>
              <span className="session-editor-help">
                Kosongkan untuk memakai durasi bawaan tiap soal, atau isi 5–300 detik untuk menyeragamkan semua soal.
              </span>
            </div>
          </section>

          <section className={`session-editor-preview quiz-${activeQuiz.accent || 'gradient'}`}>
            <div className="session-editor-preview-label"><Sparkles size={13} /> RINGKASAN</div>
            <h2>{nama.trim() || 'Nama sesi game'}</h2>
            <p>
              {template === 'rebut_sawah' ? 'Rebut Sawah (5×5)' : 'Speed Clash'} ·{' '}
              {mode === 'arena' ? 'Arena' : 'Latihan'}
            </p>
            <div className="session-editor-preview-row">
              <Users size={15} /><span>{selectedClass?.nama || 'Pilih kelas'}</span>
            </div>
            <div className="session-editor-preview-row">
              <CalendarDays size={15} /><span>{formatSchedule(jadwal)}</span>
            </div>
            <div className="session-editor-preview-row">
              <ClipboardList size={15} /><span>{jumlahSoal} soal · {activeQuiz.name}</span>
            </div>
            <div className="session-editor-preview-row">
              <Timer size={15} />
              <span>
                {String(durasiDetik).trim() ? `${durasiDetik} detik per soal` : 'Durasi mengikuti tiap soal'}
              </span>
            </div>
          </section>
        </aside>
      </div>

      {formError && <p className="session-editor-error" role="alert">{formError}</p>}

      <footer className="session-editor-footer">
        <button type="button" className="btn-outline" onClick={onBack} disabled={saving}>
          Batal
        </button>
        <div>
          {!sessionToEdit && (
            <button type="button" className="btn-outline" disabled={saving} onClick={() => saveSession('draft')}>
              {saving ? 'Menyimpan...' : 'Simpan draf'}
            </button>
          )}
          {(!sessionToEdit || sessionToEdit.status !== 'scheduled') && (
            <button type="button" className="btn-outline" disabled={saving} onClick={() => saveSession('scheduled')}>
              {saving ? 'Menyimpan...' : 'Jadwalkan'}
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            className={sessionToEdit ? 'btn-primary-blue' : 'btn-pink'}
            onClick={() =>
              saveSession(
                sessionToEdit && sessionToEdit.status !== 'draft'
                  ? sessionToEdit.status
                  : 'scheduled',
                true,
              )
            }
          >
            <MonitorPlay size={16} />
            {saving ? 'Menyimpan...' : sessionToEdit ? 'Simpan & buka' : 'Simpan & buka SmartBoard'}
          </button>
          {sessionToEdit && (
            <button
              type="button"
              disabled={saving}
              className="btn-primary-blue"
              onClick={() => saveSession(sessionToEdit.status)}
            >
              {saving ? 'Menyimpan...' : 'Simpan perubahan'}
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
