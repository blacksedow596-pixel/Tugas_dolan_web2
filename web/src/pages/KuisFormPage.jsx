import React, { useState } from 'react'
import { ArrowLeft, BookOpen, Archive } from 'lucide-react'
import { BAB_OPTIONS } from '../data/questionsData'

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
    chapter: existingQuiz?.chapterDefault || BAB_OPTIONS[0],
    description: existingQuiz?.shortDesc || '',
  })
  const [error, setError] = useState('')

  const updateField = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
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

    onSave({
      ...(existingQuiz || {}),
      id: existingQuiz?.id || `quiz-${Date.now()}`,
      name,
      code: values.code.trim().toUpperCase() || createCode(name),
      badge: existingQuiz?.badge || 'Baru',
      shortDesc: values.description.trim() || 'Kuis interaktif untuk kelas.',
      detailDesc: values.description.trim() || 'Kuis interaktif untuk kelas.',
      chapterDefault: values.chapter,
      timing: existingQuiz?.timing || '30s · individu',
      accent: existingQuiz?.accent || 'gradient',
    })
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
            <button type="button" className="btn-outline" onClick={onBack}>Batal</button>
            <button type="button" className="btn-primary-blue" onClick={() => onDelete(existingQuiz.id)}>
              <Archive size={15} /> Arsipkan bank soal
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
            <label className="field-label" htmlFor="quiz-name">Nama kuis</label>
            <input
              id="quiz-name"
              name="name"
              className="field-input"
              placeholder="Contoh: Tantangan Aljabar"
              value={values.name}
              onChange={updateField}
              autoFocus
            />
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
          <button type="button" className="btn-outline" onClick={onBack}>Batal</button>
          <button type="submit" className="btn-primary-blue">
            {mode === 'edit' ? 'Simpan perubahan' : 'Buat kuis'}
          </button>
        </div>
      </form>
    </div>
  )
}
