import React, { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Sparkles,
  Save,
  Trash2,
  Pencil,
  Search,
  CheckCircle2,
  BookOpen,
} from 'lucide-react'
import {
  MAPEL_OPTIONS,
  BAB_OPTIONS,
  TIPE_OPTIONS,
  BLOOM_OPTIONS,
  KESULITAN_OPTIONS,
} from '../data/questionsData'

const EMPTY_FORM = {
  quizId: 'speed-clash',
  mapel: 'Matematika',
  bab: 'Bab 3 · Barisan dan deret',
  tipe: 'Pilihan ganda',
  bloom: 'C3 · Menerapkan',
  kesulitan: 'Sedang',
  durasi: 30,
  teks: 'Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?',
  opsi: {
    A: '100',
    B: '110',
    C: '120',
    D: '90',
  },
  kunci: 'B',
  pembahasan: 'S10 = 10/2 × (2 + 2 + 9 × 2) = 5 × 22 = 110.',
}

function getAnswerConfig(tipe) {
  if (tipe === 'Benar / Salah') {
    return { opsi: { A: 'Benar', B: 'Salah' }, kunci: 'A' }
  }
  if (tipe === 'Isian singkat') {
    return { opsi: { A: '' }, kunci: 'A' }
  }
  return { opsi: { A: '', B: '', C: '', D: '' }, kunci: 'A' }
}

export default function TambahSoalPage({
  questions,
  quizzes,
  defaultQuizId,
  defaultDuration = 30,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  onBack,
  onNotify,
}) {
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    durasi: defaultDuration,
    quizId: defaultQuizId || quizzes[0]?.id || '',
  })
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [filterQuiz, setFilterQuiz] = useState(defaultQuizId || (quizzes[0]?.id ?? 'all'))
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (defaultQuizId) {
      setForm((prev) => ({ ...prev, quizId: defaultQuizId }))
      setFilterQuiz(defaultQuizId)
    }
  }, [defaultQuizId])

  const handleOptionChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      opsi: { ...prev.opsi, [key]: value },
    }))
    setFieldErrors((prev) => ({ ...prev, [`opsi_${key}`]: false }))
  }

  const handleTypeChange = (tipe) => {
    setForm((prev) => ({ ...prev, tipe, ...getAnswerConfig(tipe) }))
    setFieldErrors({})
  }

  const handleReset = () => {
    setEditingId(null)
    setFieldErrors({})
    setForm({
      ...EMPTY_FORM,
      durasi: defaultDuration,
      quizId: form.quizId,
      tipe: form.tipe,
      teks: '',
      ...getAnswerConfig(form.tipe),
      pembahasan: '',
    })
  }

  const handleEditQuestion = (q) => {
    const matchedBloom =
      BLOOM_OPTIONS.find((opt) => opt.startsWith(String(q.bloom || 'C3').slice(0, 2))) ||
      BLOOM_OPTIONS[2] ||
      'C3 · Menerapkan'
    const baseOpsi = getAnswerConfig(q.tipe).opsi
    setEditingId(q.id)
    setFieldErrors({})
    setForm({
      quizId: q.quizId,
      mapel: q.mapel || MAPEL_OPTIONS[0],
      bab: q.bab || BAB_OPTIONS[0],
      tipe: q.tipe || 'Pilihan ganda',
      bloom: matchedBloom,
      kesulitan: q.kesulitan || 'Sedang',
      durasi: Number(q.durasi) || defaultDuration,
      teks: q.teks || '',
      opsi: { ...baseOpsi, ...(q.opsi || {}) },
      kunci: q.kunci || 'A',
      pembahasan: q.pembahasan || '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleFillExample = () => {
    setEditingId(null)
    setFieldErrors({})
    setForm((prev) => ({
      ...prev,
      mapel: 'Matematika',
      bab: 'Bab 3 · Barisan dan deret',
      tipe: 'Pilihan ganda',
      bloom: 'C4 · Menganalisis',
      kesulitan: 'Sedang',
      durasi: 35,
      teks: 'Diketahui suku ke-2 barisan geometri adalah 6 dan suku ke-5 adalah 48. Suku pertama barisan tersebut adalah?',
      opsi: {
        A: '2',
        B: '3',
        C: '4',
        D: '6',
      },
      kunci: 'B',
      pembahasan: 'r³ = U5 / U2 = 48 / 6 = 8 → r = 2. Maka U1 = U2 / r = 6 / 2 = 3.',
    }))
    onNotify('Contoh soal draf diisi ke form!')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return
    const nextErrors = {}
    if (!form.teks.trim()) {
      nextErrors.teks = true
      setFieldErrors(nextErrors)
      onNotify('Teks soal tidak boleh kosong.')
      return
    }
    if (!quizzes.some((quiz) => quiz.id === form.quizId)) {
      onNotify('Pilih kuis yang tersedia sebelum menyimpan soal.')
      return
    }
    if (form.tipe === 'Pilihan ganda') {
      const emptyKeys = ['A', 'B', 'C', 'D'].filter((key) => !String(form.opsi[key] || '').trim())
      if (emptyKeys.length > 0) {
        emptyKeys.forEach((key) => { nextErrors[`opsi_${key}`] = true })
        setFieldErrors(nextErrors)
        onNotify(`Opsi ${emptyKeys.join(', ')} masih kosong, lengkapi semua opsi jawaban.`)
        return
      }
    }
    if (form.tipe === 'Isian singkat' && !String(form.opsi.A || '').trim()) {
      nextErrors.opsi_A = true
      setFieldErrors(nextErrors)
      onNotify('Jawaban benar wajib diisi.')
      return
    }
    if (form.tipe !== 'Isian singkat' && !form.kunci) {
      onNotify('Pilih kunci jawaban.')
      return
    }

    setFieldErrors({})
    setSaving(true)
    try {
      const payload = {
        ...form,
        id: editingId || `q-${Date.now()}`,
        durasi: Number(form.durasi) || 30,
        reviewed: true,
      }
      if (editingId && onUpdateQuestion) {
        const ok = await onUpdateQuestion(editingId, payload)
        if (ok === false) return
        setEditingId(null)
      } else {
        const ok = await onAddQuestion(payload)
        if (ok === false) return
      }
      setFilterQuiz(form.quizId)
      setForm((prev) => ({
        ...prev,
        teks: '',
        ...getAnswerConfig(prev.tipe),
        pembahasan: '',
      }))
    } finally {
      setSaving(false)
    }
  }

  const filteredQuestions = questions.filter((q) => {
    const matchQuiz = filterQuiz === 'all' || q.quizId === filterQuiz
    const matchText =
      !searchTerm.trim() ||
      q.teks.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.bab.toLowerCase().includes(searchTerm.toLowerCase())
    return matchQuiz && matchText
  })

  return (
    <div className="page-container">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={16} />
        Kembali ke bank soal
      </button>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">Tambah soal</h1>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Susun soal baru dan lihat daftar soal kuis secara langsung di sebelah kanan.
          </span>
        </div>

        <button
          type="button"
          className="btn-soft-pink"
          onClick={handleFillExample}
          title="Isi contoh soal cepat"
        >
          <Sparkles size={14} />
          Generasi AI · Rencana depan
        </button>
      </div>

      <div className="tambah-layout">
        {/* ================= FORM TAMBAH SOAL ================= */}
        <form onSubmit={handleSubmit}>
          <div className="form-card">
            <h2 className="form-card-title">Identitas soal</h2>
            <div className="form-grid-3" style={{ marginBottom: 14 }}>
              <div className="field-group">
                <label className="field-label">Mapel</label>
                <select
                  className="field-select"
                  value={form.mapel}
                  onChange={(e) => setForm({ ...form, mapel: e.target.value })}
                >
                  {MAPEL_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label">Bab</label>
                <select
                  className="field-select"
                  value={form.bab}
                  onChange={(e) => setForm({ ...form, bab: e.target.value })}
                >
                  {BAB_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label">Tipe soal</label>
                <select
                  className="field-select"
                  value={form.tipe}
                  onChange={(e) => handleTypeChange(e.target.value)}
                >
                  {TIPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-3">
              <div className="field-group">
                <label className="field-label">Level Bloom</label>
                <select
                  className="field-select"
                  value={form.bloom}
                  onChange={(e) => setForm({ ...form, bloom: e.target.value })}
                >
                  {BLOOM_OPTIONS.map((bl) => (
                    <option key={bl} value={bl}>
                      {bl}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label">Kesulitan</label>
                <select
                  className="field-select"
                  value={form.kesulitan}
                  onChange={(e) => setForm({ ...form, kesulitan: e.target.value })}
                >
                  {KESULITAN_OPTIONS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label">Durasi (detik)</label>
                <input
                  type="number"
                  min={10}
                  max={180}
                  className="field-input"
                  value={form.durasi}
                  onChange={(e) => setForm({ ...form, durasi: e.target.value })}
                />
              </div>
            </div>

            <div className="field-group" style={{ marginTop: 14 }}>
              <label className="field-label">Masukkan ke kuis game</label>
              <select
                className="field-select"
                value={form.quizId}
                onChange={(e) => setForm({ ...form, quizId: e.target.value })}
              >
                {quizzes.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} ({questions.filter((q) => q.quizId === tpl.id).length} soal saat ini)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-card">
            <h2 className="form-card-title">{editingId ? 'Edit soal' : 'Isi soal'}</h2>

            <div className="field-group" style={{ marginBottom: 16 }}>
              <label className="field-label">Teks soal *</label>
              <textarea
                rows={3}
                className="field-textarea"
                aria-invalid={Boolean(fieldErrors.teks)}
                style={fieldErrors.teks ? { borderColor: 'var(--pink-500)' } : undefined}
                placeholder="Tulis pertanyaan di sini..."
                value={form.teks}
                onChange={(e) => {
                  setForm({ ...form, teks: e.target.value })
                  setFieldErrors((prev) => ({ ...prev, teks: false }))
                }}
              />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="field-label" style={{ display: 'block', marginBottom: 10 }}>
                {form.tipe === 'Isian singkat'
                  ? 'Jawaban benar *'
                  : form.tipe === 'Benar / Salah'
                    ? 'Pilih jawaban yang benar *'
                    : 'Opsi jawaban — pilih satu sebagai kunci *'}
              </label>
              {form.tipe === 'Isian singkat' ? (
                <input
                  type="text"
                  className="field-input"
                  aria-label="Jawaban benar"
                  aria-invalid={Boolean(fieldErrors.opsi_A)}
                  style={fieldErrors.opsi_A ? { borderColor: 'var(--pink-500)' } : undefined}
                  placeholder="Tulis jawaban yang benar"
                  value={form.opsi.A}
                  onChange={(e) => handleOptionChange('A', e.target.value)}
                />
              ) : (
                Object.entries(form.opsi).map(([key, answer]) => {
                  const isSelected = form.kunci === key
                  const hasError = Boolean(fieldErrors[`opsi_${key}`])
                  return (
                    <div key={key} className="option-row">
                      <div
                        className="option-radio-btn"
                        onClick={() => setForm((prev) => ({ ...prev, kunci: key }))}
                        role="radio"
                        aria-checked={isSelected}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setForm((prev) => ({ ...prev, kunci: key }))
                          }
                        }}
                      >
                        <span className={`option-radio-dot ${isSelected ? 'selected' : ''}`} />
                        <span className={`option-letter ${isSelected ? 'selected' : ''}`}>
                          {key}
                        </span>
                      </div>
                      <input
                        type="text"
                        className="field-input"
                        aria-invalid={hasError}
                        style={hasError ? { borderColor: 'var(--pink-500)' } : undefined}
                        placeholder={form.tipe === 'Benar / Salah' ? answer : `Jawaban opsi ${key}`}
                        value={answer}
                        disabled={form.tipe === 'Benar / Salah'}
                        onChange={(e) => handleOptionChange(key, e.target.value)}
                      />
                    </div>
                  )
                })
              )}
            </div>

            <div className="field-group" style={{ marginBottom: 18 }}>
              <label className="field-label">
                Pembahasan (tampil setelah jawaban dibuka)
              </label>
              <textarea
                rows={2}
                className="field-textarea"
                placeholder="Tulis langkah penyelesaian atau pembahasan singkat..."
                value={form.pembahasan}
                onChange={(e) => setForm({ ...form, pembahasan: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-outline" onClick={handleReset} disabled={saving}>
                Batal
              </button>
              <button type="submit" className="btn-primary-blue" disabled={saving}>
                <Save size={15} />
                {saving ? 'Menyimpan...' : editingId ? 'Simpan perubahan' : 'Simpan soal'}
              </button>
            </div>
          </div>
        </form>

        {/* ================= DAFTAR SOAL BESERTA ISINYA ================= */}
        <section className="bank-list-card">
          <div className="section-header" style={{ marginBottom: 12 }}>
            <h2 className="form-card-title" style={{ margin: 0 }}>
              <BookOpen size={17} color="var(--pink-500)" />
              Daftar Soal ({filteredQuestions.length})
            </h2>
            <span className="pill pill-pink">
              Total Bank: {questions.length} soal
            </span>
          </div>

          {/* Filter by Quiz + Search */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`preset-chip ${filterQuiz === 'all' ? 'active' : ''}`}
                onClick={() => setFilterQuiz('all')}
              >
                Semua ({questions.length})
              </button>
              {quizzes.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  className={`preset-chip ${filterQuiz === tpl.id ? 'active' : ''}`}
                  onClick={() => setFilterQuiz(tpl.id)}
                >
                  {tpl.name} ({questions.filter((q) => q.quizId === tpl.id).length})
                </button>
              ))}
            </div>

            <div style={{ position: 'relative' }}>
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
                placeholder="Cari teks soal atau bab..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="question-bank-scroll">
            {filteredQuestions.map((q, index) => {
              const tpl = quizzes.find((t) => t.id === q.quizId)
              return (
                <article key={q.id} className="bank-q-item">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="mini-q-num">#{index + 1}</span>
                      <span className="pill pill-blue">{tpl ? tpl.name : q.quizId}</span>
                      <span className="pill pill-pink">{q.kesulitan}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                        {q.bloom.split(' · ')[0]} · {q.durasi}s
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ padding: '4px 8px', fontSize: 11.5 }}
                        onClick={() => handleEditQuestion(q)}
                        title="Edit soal"
                        aria-label="Edit soal"
                      >
                        <Pencil size={13} color="var(--deep-blue-700)" />
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ padding: '4px 8px', fontSize: 11.5 }}
                        onClick={() => onDeleteQuestion(q.id)}
                        title="Hapus soal"
                        aria-label="Hapus soal"
                      >
                        <Trash2 size={13} color="var(--pink-600)" />
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: 'var(--deep-blue-900)',
                      lineHeight: 1.45,
                    }}
                  >
                    {q.teks}
                  </div>

                  <div className="bank-q-options">
                    {Object.entries(q.opsi || {}).map(([opt, answer]) => (
                      <div
                        key={opt}
                        className={`bank-q-opt ${q.kunci === opt ? 'correct' : ''}`}
                      >
                        {q.tipe !== 'Isian singkat' && <strong>{opt}.</strong>} {answer}{' '}
                        {q.kunci === opt && (
                          <CheckCircle2
                            size={12}
                            style={{ verticalAlign: 'middle', marginLeft: 4 }}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {q.pembahasan && (
                    <div
                      style={{
                        fontSize: 11.5,
                        color: 'var(--text-muted)',
                        background: 'var(--deep-blue-50)',
                        padding: '7px 10px',
                        borderRadius: 9,
                      }}
                    >
                      <strong style={{ color: 'var(--deep-blue-900)' }}>Pembahasan:</strong>{' '}
                      {q.pembahasan}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}
