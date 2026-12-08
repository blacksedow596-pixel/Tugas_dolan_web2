import React from 'react'
import { ArrowRight, Gamepad2, Play } from 'lucide-react'
import { GAME_TEMPLATES } from '../data/questionsData'

export default function QuizLobbyPage({ questions, quizzes = GAME_TEMPLATES, onStartQuiz }) {
  return (
    <div className="page-container student-quiz-page">
      <div className="student-quiz-header">
        <div>
          <span className="student-quiz-eyebrow">RUANG KUIS SISWA</span>
          <h1 className="page-title">Pilih permainan</h1>
          <p>Semua kuis memakai soal aktif dari bank soal guru.</p>
        </div>
        <div className="student-quiz-count">
          <Gamepad2 size={17} />
          {quizzes.length} kuis tersedia
        </div>
      </div>

      <div className="student-quiz-list">
        {quizzes.map((template, index) => {
          const count = questions.filter((question) => question.quizId === template.id).length
          return (
            <article className="student-quiz-card" key={template.id}>
              <div className={`student-quiz-icon student-quiz-icon-${index % 4}`}>
                {template.code}
              </div>
              <div className="student-quiz-details">
                <div className="student-quiz-title-row">
                  <h2>{template.name}</h2>
                  <span className="pill pill-pink">{count} soal</span>
                </div>
                <p>{template.shortDesc}</p>
                <span className="student-quiz-meta">
                  {template.chapterDefault} <span aria-hidden="true">·</span> {template.timing}
                </span>
              </div>
              <button
                className="btn-primary-blue student-quiz-start"
                type="button"
                disabled={count === 0}
                onClick={() => onStartQuiz(template.id)}
              >
                <Play size={15} />
                Mulai kuis
                <ArrowRight size={15} />
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
