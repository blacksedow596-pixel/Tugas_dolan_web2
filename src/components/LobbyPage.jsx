import Brand from "./Brand.jsx";
import EmptyState from "./EmptyState.jsx";
import Footer from "./Footer.jsx";
import LobbySidebar from "./LobbySidebar.jsx";
import QuizCard from "./QuizCard.jsx";

export default function LobbyPage({ quizzes }) {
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
            <span className="count-badge">{quizzes.length} kuis</span>
          </div>

          {quizzes.length > 0 ? (
            <div className="quiz-list">
              {quizzes.map((quiz, index) => (
                <QuizCard key={quiz.id ?? index} quiz={quiz} index={index} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada kuis"
              description="Kuis akan tampil di sini setelah data dari halaman temanmu dihubungkan."
            />
          )}
        </section>

        <LobbySidebar />
      </main>
      <Footer />
    </>
  );
}
