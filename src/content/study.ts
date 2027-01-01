import type { AnswerSection, Question, StudyGroup } from './types'

// Most worthwhile to prepare first (BR-02).
const groupNames: readonly StudyGroup[] = ['固定申論', '啤酒特性', '配方', '風格比較']

export interface QuestionGroup {
  name: StudyGroup
  questions: Question[]
}

export function groupQuestions(questions: readonly Question[]): QuestionGroup[] {
  return groupNames.map((name) => ({
    name,
    questions: questions
      .filter((q) => q.study_group === name)
      .sort((a, b) => a.group_order - b.group_order),
  }))
}

/** The sections of one question, in the order they are written in the exam. */
export function sectionsOf(
  question: Question | undefined,
  answerSections: readonly AnswerSection[],
): AnswerSection[] {
  return answerSections
    .filter((s) => s.question_id === question?.question_id)
    .sort((a, b) => a.section_order - b.section_order)
}
