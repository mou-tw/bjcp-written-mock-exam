import type { TrueFalseQuestion } from '../content/types'

/** 抽 20 題 or 練全部 124 題 */
export type RoundMode = 'draw20' | 'all'

export interface RoundItem {
  /** Position in this round, from 1 */
  order: number
  question: TrueFalseQuestion
  /** null until the user answers */
  answer: boolean | null
}

export function createRound(questions: readonly TrueFalseQuestion[], mode: RoundMode): RoundItem[] {
  const shuffled = shuffle(questions)
  return (mode === 'draw20' ? shuffled.slice(0, 20) : shuffled).map((question, index) => ({
    order: index + 1,
    question,
    answer: null,
  }))
}

/** Fisher-Yates, so every order is equally likely. */
function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}
