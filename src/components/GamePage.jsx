import { useState } from "react";
import AnswerOption from "./AnswerOption.jsx";
import Brand from "./Brand.jsx";
import EmptyState from "./EmptyState.jsx";
import Footer from "./Footer.jsx";
import GameSidebar from "./GameSidebar.jsx";

export default function GamePage({ quiz }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  const question = questions[currentIndex];
  const progress = questions.length ? Math.round((currentIndex / questions.length) * 100) : 0;
  const emptyDescription = quiz
    ? `Belum ada soal di kuis “${quiz.title || "ini"}”.`
    : "Soal dari kuis yang dipilih akan tampil di area ini.";

  function goToNextQuestion() {
    if (selectedIndex === null || !question) return;

    const updatedScore = selectedIndex === question.correctIndex ? score + 100 : score;
    setScore(updatedScore);

    if (currentIndex === questions.length - 1) {
      setFinished(true);
      return;
    }

    setCurrentIndex((index) => index + 1);
    setSelectedIndex(null);
  }

  return (
    <>
      <header className="topbar game-topbar">
        <Brand />
        <div className="game-heading">
          <span className="game-mode">Speed Clash</span>
          <span className="topbar-divider">·</span>
          <span className="game-quiz-name">{quiz?.title || "Permainan"}</span>
        </div>
        <a className="back-link" href="/">← Daftar kuis</a>
      </header>

      <main className="game-layout">
        <section className="question-column">
          {questions.length === 0 || !quiz ? (
            <EmptyState title="Soal belum tersedia" description={emptyDescription} game />
          ) : finished ? (
            <div className="empty-state game-empty">
              <span className="empty-icon result-icon" aria-hidden="true">✓</span>
              <h1>Kuis selesai!</h1>
              <p>Skor akhir kamu {score} poin dari {questions.length} soal.</p>
              <a className="primary-button link-button" href="/">Kembali ke daftar kuis</a>
            </div>
          ) : (
            <>
              <div className="question-meta">
                <span>SOAL {currentIndex + 1} / {questions.length}</span>
                <span className="progress-label">{progress}% selesai</span>
              </div>
              <div className="progress-track" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>

              <article className="question-card" aria-live="polite">
                <span className="question-kicker">PERTANYAAN</span>
                <h1>{question?.text || ""}</h1>
              </article>

              <div className="answer-grid">
                {(Array.isArray(question?.options) ? question.options : []).map((option, index) => (
                  <AnswerOption
                    key={`${index}-${option}`}
                    option={option}
                    index={index}
                    selected={selectedIndex === index}
                    onSelect={() => setSelectedIndex(index)}
                  />
                ))}
              </div>

              <div className="question-actions">
                <span className="answer-hint">{selectedIndex === null ? "Pilih satu jawaban untuk melanjutkan." : "Jawaban dipilih."}</span>
                <button className="primary-button" type="button" disabled={selectedIndex === null} onClick={goToNextQuestion}>
                  {currentIndex === questions.length - 1 ? "Lihat hasil" : "Soal berikutnya"}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </>
          )}
        </section>

        <GameSidebar question={question} score={score} />
      </main>
      <Footer game />
    </>
  );
}
