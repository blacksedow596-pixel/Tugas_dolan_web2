export default function QuizCard({ quiz, index }) {
  const quizId = quiz.id ?? index;
  const questionCount = Array.isArray(quiz.questions) ? quiz.questions.length : 0;

  return (
    <article className="quiz-card">
      <span className={`quiz-icon quiz-icon-${index % 4}`}>
        {(quiz.title || "K").slice(0, 1).toUpperCase()}
      </span>
      <div className="quiz-details">
        <h3>{quiz.title || `Kuis ${index + 1}`}</h3>
        <p>{questionCount} soal</p>
      </div>
      <a className="primary-button quiz-button" href={`/?page=game&id=${encodeURIComponent(quizId)}`}>
        Mulai kuis
      </a>
    </article>
  );
}
