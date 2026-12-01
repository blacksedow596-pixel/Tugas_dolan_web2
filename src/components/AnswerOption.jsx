const answerLetters = ["A", "B", "C", "D", "E", "F"];

export default function AnswerOption({ option, index, selected, onSelect }) {
  return (
    <button
      className={`answer-option answer-option-${index % 4}${selected ? " is-selected" : ""}`}
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="answer-letter">{answerLetters[index] || index + 1}</span>
      <span className="answer-text">{option}</span>
    </button>
  );
}
