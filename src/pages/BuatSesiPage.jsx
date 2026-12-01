import React, { useState, useEffect } from 'react'
import { ArrowLeft, MonitorPlay, CheckCircle2, Sparkles } from 'lucide-react'
import {
  GAME_TEMPLATES,
  BAB_OPTIONS,
  KELAS_OPTIONS,
} from '../data/questionsData'

export default function BuatSesiPage({
  questions,
  selectedQuizId,
  onBack,
  onLaunchSmartBoard,
}) {
  const [kelas, setKelas] = useState('XI IPA 2')
  const [bab, setBab] = useState('Bab 3 · Barisan dan deret')
  const [jumlahSoal, setJumlahSoal] = useState(10)
  const [templateId, setTemplateId] = useState(selectedQuizId || 'speed-clash')
  const [mode, setMode] = useState('latihan')

  useEffect(() => {
    if (selectedQuizId) {
      setTemplateId(selectedQuizId)
      const tpl = GAME_TEMPLATES.find((t) => t.id === selectedQuizId)
      if (tpl) setBab(tpl.chapterDefault)
    }
  }, [selectedQuizId])

  const activeTemplate =
    GAME_TEMPLATES.find((t) => t.id === templateId) || GAME_TEMPLATES[0]

  // Kumpulkan soal dari kuis yang dipilih, lalu jika user minta > jumlah soal di kuis tsb (misal 15 atau 20),
  // gabungkan dengan soal lain di bank soal agar kuis 10 dan > 10 soal selalu terpenuhi!
  const quizPrimaryQuestions = questions.filter((q) => q.quizId === templateId)
  const otherQuestions = questions.filter((q) => q.quizId !== templateId)
  const combinedPool = [...quizPrimaryQuestions, ...otherQuestions]

  const safeCount = Math.max(10, Math.min(Number(jumlahSoal) || 10, combinedPool.length))
  const shortBab = bab.startsWith('Semua') ? 'Semua Bab' : bab.split(' · ')[0]

  const handleTemplateSelect = (tpl) => {
    setTemplateId(tpl.id)
    setBab(tpl.chapterDefault)
  }

  const handleLaunch = () => {
    const selectedQuestions = combinedPool.slice(0, safeCount)
    onLaunchSmartBoard({
      kelas,
      bab,
      jumlahSoal: selectedQuestions.length,
      template: activeTemplate,
      mode,
      questions: selectedQuestions,
    })
  }

  return (
    <div className="page-container">
      <button type="button" className="back-link" onClick={onBack}>
        <ArrowLeft size={16} />
        Kembali ke bank soal
      </button>

      <div className="page-header-row">
        <div>
          <h1 className="page-title">Buat sesi game</h1>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            Atur kelas, materi, template arena, dan jumlah soal (minimal 10 atau lebih dari 10 soal).
          </span>
        </div>
        <span className="pill pill-pink">
          <Sparkles size={13} />
          Bank aktif: {questions.length} soal siap pakai
        </span>
      </div>

      {/* 1 · PILIH MATERI */}
      <section className="form-card">
        <h2 className="form-card-title">1 · Pilih materi</h2>
        <div className="form-grid-3">
          <div className="field-group">
            <label className="field-label">Kelas</label>
            <select
              className="field-select"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
            >
              {KELAS_OPTIONS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label">Bab</label>
            <select
              className="field-select"
              value={bab}
              onChange={(e) => setBab(e.target.value)}
            >
              {BAB_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
              <option value="Semua Bab · Campuran">Semua Bab · Campuran</option>
            </select>
          </div>

          <div className="field-group">
            <label className="field-label">Jumlah soal (10 atau &gt; 10)</label>
            <input
              type="number"
              min={10}
              max={combinedPool.length}
              className="field-input"
              value={jumlahSoal}
              onChange={(e) => setJumlahSoal(e.target.value)}
            />
            <div className="count-presets">
              {[10, 12, 15, 20].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`preset-chip ${Number(jumlahSoal) === preset ? 'active' : ''}`}
                  onClick={() => setJumlahSoal(preset)}
                >
                  {preset} soal
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2 · PILIH TEMPLATE GAME */}
      <section className="form-card">
        <h2 className="form-card-title">2 · Pilih template game</h2>
        <div className="template-select-grid">
          {GAME_TEMPLATES.map((tpl) => {
            const isSelected = tpl.id === templateId
            const countInTpl = questions.filter((q) => q.quizId === tpl.id).length
            return (
              <button
                key={tpl.id}
                type="button"
                className={`template-choice-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleTemplateSelect(tpl)}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--deep-blue-900)' }}>
                      {tpl.name}
                    </span>
                    <span className={`pill ${isSelected ? 'pill-pink' : 'pill-blue'}`}>
                      {isSelected ? (
                        <>
                          <CheckCircle2 size={12} />
                          {tpl.badge}
                        </>
                      ) : (
                        tpl.badge
                      )}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.5, color: 'var(--text-muted)' }}>
                    {tpl.detailDesc}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 11.5,
                    fontWeight: 700,
                    paddingTop: 10,
                    borderTop: '1px dashed var(--border-color)',
                  }}
                >
                  <span style={{ color: 'var(--text-soft)' }}>{tpl.timing}</span>
                  <span style={{ color: 'var(--pink-600)' }}>{countInTpl} soal kuis</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* 3 · MODE PERMAINAN */}
      <section className="form-card">
        <h2 className="form-card-title">3 · Mode permainan</h2>
        <div className="mode-pills">
          <button
            type="button"
            className={`mode-pill ${mode === 'latihan' ? 'active' : ''}`}
            onClick={() => setMode('latihan')}
          >
            Latihan · semua siswa main sampai akhir
          </button>
          <button
            type="button"
            className={`mode-pill ${mode === 'arena' ? 'active' : ''}`}
            onClick={() => setMode('arena')}
          >
            Arena · eliminasi + musik
          </button>
        </div>
      </section>

      {/* BOTTOM DARK DEEP BLUE SUMMARY BAR */}
      <div className="smartboard-summary-bar">
        <div>
          <div style={{ fontSize: 15, fontWeight: 800 }}>
            Siap: {activeTemplate.name} · mode {mode === 'latihan' ? 'Latihan' : 'Arena'} ·{' '}
            {safeCount} soal {shortBab}
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 3 }}>
            Target kelas {kelas} · Semua jawaban disertai pembahasan interaktif
          </div>
        </div>

        <button type="button" className="btn-pink" onClick={handleLaunch}>
          <MonitorPlay size={17} />
          Tampilkan di SmartBoard
        </button>
      </div>
    </div>
  )
}
