import { useState, useCallback } from 'react'
import { INITIAL_QUESTIONS, GAME_TEMPLATES } from '../data/questionsData'

export function useKuis() {
  const [quizzes, setQuizzes] = useState(GAME_TEMPLATES)
  const [questions, setQuestions] = useState(INITIAL_QUESTIONS)

  const addQuestion = useCallback((newQ) => {
    setQuestions((prev) => [newQ, ...prev])
  }, [])

  const deleteQuestion = useCallback((id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id))
  }, [])

  return { quizzes, setQuizzes, questions, setQuestions, addQuestion, deleteQuestion }
}
