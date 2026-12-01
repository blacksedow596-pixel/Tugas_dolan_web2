import { useState } from "react";
import { quizData } from "./data/quizData.js";
import "./styles.css";

const answerLetters = ["A", "B", "C", "D", "E", "F"];

function Brand() {
  return (
    <a className="brand" href="/" aria-label="ASALink Arena, beranda">
      <span className="brand-mark">A</span>
      <span>
        ASALink <strong>Arena</strong>
      </span>
    </a>
  );
}

function Footer({ game = false }) {
  return (
    <footer className="page-footer">
      ASALink Arena <span>•</span> {game ? "Fokus dan selamat bermain!" : "Belajar sambil bermain"}
    </footer>
  );
}

function LobbyPage() {
  return (
    <>
      <header className="topbar">
        <Brand />
        <span className="topbar-label">Ruang Kuis</span>
      </header>

      <main className="lobby-layout">
        <section className="lobby-content">
          <p className="eyebrow">SIAP BERMAIN?</p>
          <h1>Selamat datang, siap main?</h1>
          <p className="intro">Pilih kuis untuk mulai bermain. Soal akan muncul dari data kuis yang tersedia.</p>

          <div className="section-heading">
            <h2>Kuis yang tersedia</h2>
            <span className="count-badge">{quizData.length} kuis</span>
          </div>

          {quizData.length > 0 ? (
            <div className="quiz-list">
              {quizData.map((quiz, index) => (
                <article className="quiz-card" key={quiz.id ?? index}>
                  <span className={`quiz-icon quiz-icon-${index % 4}`}>
                    {(quiz.title || "K").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="quiz-details">
                    <h3>{quiz.title || `Kuis ${index + 1}`}</h3>
                    <p>{Array.isArray(quiz.questions) ? quiz.questions.length : 0} soal</p>
                  </div>
                  <a className="primary-button quiz-button" href={`/?page=game&id=${encodeURIComponent(quiz.id ?? index)}`}>
                    Mulai kuis
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada kuis"
              description="Kuis akan tampil di sini setelah data dari halaman temanmu dihubungkan."
            />
          )}
        </section>

        <aside className="lobby-aside">
          <section className="side-card class-card">
            <span className="side-card-icon" aria-hidden="true">◈</span>
            <p className="side-label">RUANG BELAJAR</p>
            <h2>Siap untuk tantangan?</h2>
            <p>Pilih satu kuis untuk melihat soal dan mulai menjawab.</p>
          </section>
          <section className="side-card">
            <div className="side-heading">
              <h2>Petunjuk</h2>
              <span aria-hidden="true">ⓘ</span>
            </div>
            <ol className="guide-list">
              <li><span>1</span>Pilih kuis dari daftar.</li>
              <li><span>2</span>Jawab soal satu per satu.</li>
              <li><span>3</span>Lihat skor setelah selesai.</li>
            </ol>
          </section>
        </aside>
      </main>
      <Footer />
    </>
  );
}

function EmptyState({ title, description, game = false }) {
  return (
    <div className={`empty-state${game ? " game-empty" : ""}`}>
      <span className="empty-icon" aria-hidden="true">✦</span>
      {game ? <h1>{title}</h1> : <h3>{title}</h3>}
      <p>{description}</p>
      {game && <a className="primary-button link-button" href="/">Kembali ke daftar kuis</a>}
    </div>
  );
}

function GamePage({ quiz }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  const question = questions[currentIndex];
  const progress = questions.length ? Math.round((currentIndex / questions.length) * 100) : 0;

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

  const emptyDescription = quiz
    ? `Belum ada soal di kuis “${quiz.title || "ini"}”.`
    : "Soal dari kuis yang dipilih akan tampil di area ini.";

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
                  <button
                    className={`answer-option answer-option-${index % 4}${selectedIndex === index ? " is-selected" : ""}`}
                    key={`${index}-${option}`}
                    type="button"
                    aria-pressed={selectedIndex === index}
                    onClick={() => setSelectedIndex(index)}
                  >
                    <span className="answer-letter">{answerLetters[index] || index + 1}</span>
                    <span className="answer-text">{option}</span>
                  </button>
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

        <aside className="game-sidebar">
          <section className="side-card timer-card">
            <span className="side-label">WAKTU MENJAWAB</span>
            <strong className="timer-value">{question?.timeLimit ?? "—"}</strong>
            <span className="timer-unit">detik per soal</span>
            <div className="timer-track" aria-hidden="true"><span /></div>
          </section>
          <section className="side-card score-card">
            <div className="side-heading">
              <h2>Skor kamu</h2>
              <span className="score-icon" aria-hidden="true">✦</span>
            </div>
            <strong className="score-value">{score}</strong>
            <span className="score-caption">poin terkumpul</span>
          </section>
          <section className="side-card sidebar-note">
            <span className="side-label">TIPS</span>
            <p>Baca soal dengan teliti sebelum memilih jawaban.</p>
          </section>
        </aside>
      </main>
      <Footer game />
    </>
  );
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const isGamePage = params.get("page") === "game";
  const requestedId = params.get("id");
  const quiz = quizData.find((item, index) => String(item.id ?? index) === requestedId);

  return isGamePage ? <GamePage quiz={quiz} /> : <LobbyPage />;
}
