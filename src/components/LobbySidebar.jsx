export default function LobbySidebar() {
  return (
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
  );
}
