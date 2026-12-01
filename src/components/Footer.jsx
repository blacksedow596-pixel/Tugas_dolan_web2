export default function Footer({ game = false }) {
  return (
    <footer className="page-footer">
      ASALink Arena <span>•</span> {game ? "Fokus dan selamat bermain!" : "Belajar sambil bermain"}
    </footer>
  );
}
