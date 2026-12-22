import React, { useState } from 'react'
import { ArrowLeft, BookOpen, Archive } from 'lucide-react'
import { BAB_OPTIONS, MAPEL_OPTIONS } from '../data/questionsData'

function createCode(name) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const code = words.length > 1
    ? words.map((word) => word[0]).join('')
    : words[0]?.slice(0, 3)
  return (code || 'KUI').slice(0, 3).toUpperCase()
}

export default function KuisFormPage({
  mode,
  quizzes,
  quizId,
  questionCount,
  onSave,
  onDelete,
  onBack,
}) {
  const foundQuiz = quizzes.find((quiz) => quiz.id === quizId)
  const existingQuiz = mode === 'create' ? null : foundQuiz
  const [values, setValues] = useState({
    name: existingQuiz?.name || '',
    code: existingQuiz?.code || '',
    mapel: existingQuiz?.mapel || MAPEL_OPTIONS[0] || 'Matematika',
    kelasSasaran: existingQuiz?.kelasSasaran || 'XI',
    chapter: existingQuiz?.chapterDefault || BAB_OPTIONS[0],
    description: existingQuiz?.shortDesc || '',
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const updateField = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (saving) return
    const name = values.name.trim()
    if (!name) {
      setError('Nama kuis wajib diisi.')
      return
    }

    const duplicate = quizzes.some(
      (quiz) =>
        quiz.id !== existingQuiz?.id &&
        quiz.name.trim().toLowerCase() === name.toLowerCase(),
    )
    if (duplicate) {
      setError('Nama kuis tersebut sudah digunakan.')
      return
    }

    setSaving(true)
    try {
      await onSave({
        ...(existingQuiz || {}),
        id: existingQuiz?.id || `quiz-${Date.now()}`,
        name,
        code: values.code.trim().toUpperCase() || createCode(name),
        mapel: values.mapel,
        kelasSasaran: values.kelasSasaran.trim() || 'XI',
        badge: existingQuiz?.badge || 'Baru',
        shortDesc: values.description.trim() || `${values.mapel} · ${values.chapter}`,
        detailDesc: values.description.trim() || `${values.mapel} · ${values.chapter}`,
        chapterDefault: values.chapter,
        timing: existingQuiz?.timing || '30s · individu',
        accent: existingQuiz?.accent || 'gradient',
      })
    } finally {
      setSaving(false)
    }
  }

  if (mode === 'delete') {
    if (!existingQuiz) {
      return (
        <div className="page-container quiz-editor-page">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={16} /> Kembali ke Bank Soal
          </button>
          <section className="form-card quiz-editor-card">
            <h1 className="page-title">Kuis tidak ditemukan</h1>
            <p>Kuis ini sudah tidak tersedia.</p>
          </section>
        </div>
      )
    }

    return (
      <div className="page-container quiz-editor-page">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali ke Bank Soal
        </button>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Arsipkan bank soal</h1>
            <span className="quiz-editor-subtitle">Bank soal tidak dihapus permanen agar data tetap aman.</span>
          </div>
        </div>
        <section className="form-card quiz-editor-card">
          <h2 className="form-card-title"><Archive size={17} /> Konfirmasi pengarsipan</h2>
          <p className="quiz-delete-copy">
            Arsipkan bank soal <strong>{existingQuiz.name}</strong>? Seluruh {questionCount} soal di dalamnya tetap tersimpan dan bisa dipulihkan kapan saja dari tab <strong>Diarsipkan</strong>.
          </p>
          <div className="quiz-editor-actions">
            <button type="button" className="btn-outline" onClick={onBack} disabled={saving}>Batal</button>
            <button
              type="button"
              className="btn-primary-blue"
              disabled={saving}
              onClick={async () => {
                if (saving) return
                setSaving(true)
                try {
                  await onDelete(existingQuiz.id)
                } finally {
                  setSaving(false)
                }
              }}
            >
              <Archive size={15} /> {saving ? 'Mengarsipkan...' : 'Arsipkan bank soal'}
            </button>
          </div>
        </section>
      </div>
    )
  }

  if (mode === 'edit' && !existingQuiz) {
    return (
      <div className="page-container quiz-editor-page">
        <button type="button" className="back-link" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali ke Bank Soal
        </button>
        <section className="form-card quiz-editor-card">
          <h1 className="page-title">Kuis tidak ditemukan</h1>
          <p>Kuis ini sudah tidak tersedia.</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page-container quiz-editor-page">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={16} /> Kembali ke Bank Soal
      </button>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">{mode === 'edit' ? 'Edit kuis' : 'Buat kuis baru'}</h1>
          <span className="quiz-editor-subtitle">Atur identitas kuis sebelum menambahkan soal.</span>
        </div>
      </div>

      <form className="form-card quiz-editor-card" onSubmit={handleSubmit} noValidate>
        <h2 className="form-card-title"><BookOpen size={17} /> Informasi kuis</h2>
        <div className="quiz-editor-fields">
          <div className="field-group">
            <label className="field-label" htmlFor="quiz-name">Nama kuis *</label>
            <input
              id="quiz-name"
              name="name"
              className="field-input"
              required
              aria-invalid={Boolean(error && !values.name.trim())}
              style={error && !values.name.trim() ? { borderColor: 'var(--pink-500)' } : undefined}
              placeholder="Contoh: Tantangan Aljabar"
              value={values.name}
              onChange={updateField}
              autoFocus
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="quiz-mapel">Mata pelajaran</label>
            <select
              id="quiz-mapel"
              name="mapel"
              className="field-select"
              value={values.mapel}
              onChange={updateField}
            >
              {MAPEL_OPTIONS.map((mapel) => (
                <option key={mapel} value={mapel}>{mapel}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="quiz-kelas">Kelas sasaran</label>
            <select
              id="quiz-kelas"
              name="kelasSasaran"
              className="field-select"
              value={values.kelasSasaran}
              onChange={updateField}
            >
              {['X', 'XI', 'XII'].map((kelas) => (
                <option key={kelas} value={kelas}>Kelas {kelas}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="quiz-code">Kode kuis (opsional)</label>
            <input
              id="quiz-code"
              name="code"
              className="field-input"
              placeholder="Otomatis dari nama kuis"
              value={values.code}
              onChange={updateField}
              maxLength={3}
            />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="quiz-chapter">Bab default</label>
            <select
              id="quiz-chapter"
              name="chapter"
              className="field-select"
              value={values.chapter}
              onChange={updateField}
            >
              {BAB_OPTIONS.map((chapter) => (
                <option key={chapter} value={chapter}>{chapter}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="quiz-description">Deskripsi</label>
            <input
              id="quiz-description"
              name="description"
              className="field-input"
              placeholder="Jelaskan kuis secara singkat"
              value={values.description}
              onChange={updateField}
            />
          </div>
        </div>
        {error && <p className="quiz-form-error" role="alert">{error}</p>}
        <div className="quiz-editor-actions">
          <button type="button" className="btn-outline" onClick={onBack} disabled={saving}>Batal</button>
          <button type="submit" className="btn-primary-blue" disabled={saving}>
            {saving ? 'Menyimpan...' : mode === 'edit' ? 'Simpan perubahan' : 'Buat kuis'}
          </button>
        </div>
      </form>
    </div>
  )
}
