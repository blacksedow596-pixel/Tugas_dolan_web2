import { quizData } from "./data/quizData.js";
import GamePage from "./components/GamePage.jsx";
import LobbyPage from "./components/LobbyPage.jsx";

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const isGamePage = params.get("page") === "game";
  const requestedId = params.get("id");
  const quiz = quizData.find((item, index) => String(item.id ?? index) === requestedId);

  return isGamePage ? <GamePage quiz={quiz} /> : <LobbyPage quizzes={quizData} />;
}
