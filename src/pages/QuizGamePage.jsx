import React, { useState } from 'react'
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react'
import { GAME_TEMPLATES } from '../data/questionsData'

const ANSWER_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QuizGamePage({ quizId, questions, quizzes = GAME_TEMPLATES, onBack }) {
  const template = quizzes.find((item) => item.id === quizId)
  const quizQuestions = questions.filter((question) => question.quizId === quizId)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedKey, setSelectedKey] = useState(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  const question = quizQuestions[currentIndex]
  const options = Object.entries(question?.opsi || {})
  const isShortAnswer = question?.tipe === 'Isian singkat'
  const canSubmit = selectedKey !== null && (!isShortAnswer || selectedKey.trim().length > 0)
  const progress = quizQuestions.length
    ? Math.round((currentIndex / quizQuestions.length) * 100)
    : 0

  const handleNextQuestion = () => {
    if (!question || !canSubmit) return

    const isCorrect = isShortAnswer
      ? selectedKey.trim().toLocaleLowerCase() ===
        String(question.opsi?.[question.kunci] || '').trim().toLocaleLowerCase()
      : selectedKey === question.kunci
    const nextScore = isCorrect ? score + 100 : score
    setScore(nextScore)
    if (currentIndex === quizQuestions.length - 1) {
      setFinished(true)
      return
    }

    setCurrentIndex((index) => index + 1)
    setSelectedKey(null)
  }

  if (!template || quizQuestions.length === 0) {
    return (
      <div className="page-container student-quiz-page">
        <button className="student-quiz-back" type="button" onClick={onBack}>
          <ArrowLeft size={16} /> Kembali ke daftar kuis
        </button>
        <section className="student-quiz-empty">
          <h1>Soal belum tersedia</h1>
          <p>Kuis ini belum memiliki soal aktif di bank soal.</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page-container student-quiz-page">
      <div className="student-quiz-game-top">
        <button className="student-quiz-back" type="button" onClick={onBack}>
          <ArrowLeft size={16} /> Daftar kuis
        </button>
        <div className="student-quiz-game-name">{template.name}</div>
      </div>

      {finished ? (
        <section className="student-quiz-result">
          <div className="student-quiz-result-icon"><Trophy size={30} /></div>
          <span className="student-quiz-eyebrow">PERMAINAN SELESAI</span>
          <h1>Kuis selesai!</h1>
          <p>Skor akhir kamu {score} poin dari {quizQuestions.length} soal.</p>
          <button className="btn-primary-blue" type="button" onClick={onBack}>
            Kembali ke daftar kuis
          </button>
        </section>
      ) : (
        <div className="student-quiz-game-layout">
          <section className="student-quiz-question">
            <div className="student-quiz-progress-label">
              <span>SOAL {currentIndex + 1} / {quizQuestions.length}</span>
              <span>{progress}% selesai</span>
            </div>
            <div className="student-quiz-progress">
              <span style={{ width: `${progress}%` }} />
            </div>
            <article className="student-quiz-question-card">
              <span>PERTANYAAN</span>
              <h1>{question.teks}</h1>
            </article>
            {isShortAnswer ? (
              <div className="field-group">
                <label className="field-label" htmlFor="student-short-answer">Jawaban kamu</label>
                <input
                  id="student-short-answer"
                  className="field-input"
                  value={selectedKey || ''}
                  onChange={(event) => setSelectedKey(event.target.value)}
                  autoComplete="off"
                />
              </div>
            ) : (
              <div className="student-quiz-options">
                {options.map(([key, answer], index) => (
                  <button
                    className={`student-quiz-option student-quiz-option-${index % 4}${selectedKey === key ? ' is-selected' : ''}`}
                    key={key}
                    type="button"
                    aria-pressed={selectedKey === key}
                    onClick={() => setSelectedKey(key)}
                  >
                    <span>{ANSWER_LETTERS[index] || index + 1}</span>
                    <strong>{answer}</strong>
                  </button>
                ))}
              </div>
            )}
            <div className="student-quiz-actions">
              <span>{!canSubmit ? 'Isi jawaban untuk melanjutkan.' : 'Jawaban siap dikirim.'}</span>
              <button
                className="btn-primary-blue"
                type="button"
                disabled={!canSubmit}
                onClick={handleNextQuestion}
              >
                {currentIndex === quizQuestions.length - 1 ? 'Lihat hasil' : 'Soal berikutnya'}
                <ArrowRight size={16} />
              </button>
            </div>
          </section>

          <aside className="student-quiz-sidebar">
            <section className="student-quiz-side-card student-quiz-timer">
              <span>WAKTU MENJAWAB</span>
              <strong>{question.durasi ?? '—'}</strong>
              <small>detik per soal</small>
            </section>
            <section className="student-quiz-side-card">
              <span className="student-quiz-score-label">Skor kamu</span>
              <strong className="student-quiz-score">{score}</strong>
              <small>poin terkumpul</small>
            </section>
            <section className="student-quiz-side-card student-quiz-tip">
              <span>TIPS</span>
              <p>Baca soal dengan teliti sebelum memilih jawaban.</p>
            </section>
          </aside>
        </div>
      )}
    </div>
  )
}
