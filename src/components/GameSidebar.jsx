export default function GameSidebar({ question, score }) {
  return (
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
  );
}
