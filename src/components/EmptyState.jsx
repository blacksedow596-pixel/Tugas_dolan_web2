export default function EmptyState({ title, description, game = false }) {
  return (
    <div className={`empty-state${game ? " game-empty" : ""}`}>
      <span className="empty-icon" aria-hidden="true">✦</span>
      {game ? <h1>{title}</h1> : <h3>{title}</h3>}
      <p>{description}</p>
      {game && <a className="primary-button link-button" href="/">Kembali ke daftar kuis</a>}
    </div>
  );
}
