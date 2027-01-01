import type { Question, StudyGroup } from './types'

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
