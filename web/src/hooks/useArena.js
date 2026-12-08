import { useState } from 'react'
import { TIM } from '../theme/tokens'

export function useArena(initialQuestions = []) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [finished, setFinished] = useState(false)

  const currentQuestion = initialQuestions[currentIdx] || null

  const nextQuestion = () => {
    if (currentIdx + 1 >= initialQuestions.length) {
      setFinished(true)
      return
    }
    setCurrentIdx((i) => i + 1)
    setRevealed(false)
  }

  return {
    teams: TIM,
    currentIdx,
    currentQuestion,
    revealed,
    setRevealed,
    finished,
    setFinished,
    nextQuestion,
  }
}
