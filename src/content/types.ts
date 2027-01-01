// Names and options follow docs/requirements/data-model.md.

export type QuestionType = '風格比較' | '配方' | '啤酒特性' | '原料與製程'
export type StudyGroup = '固定申論' | '啤酒特性' | '配方' | '風格比較'
export type AnswerStatus = '尚無範本' | '已有範本'
export type TipKind = '寫法模板' | '高分寫法提醒'
export type Authority = '官方規定' | '個人經驗'

/** ENT-001 */
export interface Question {
  question_id: string
  question_type: QuestionType
  study_group: StudyGroup
  title: string
  prompt: string
  group_order: number
  minutes: number
  answer_status: AnswerStatus
  /** Default only. What the user has memorized is kept in the browser, not in the content. */
  is_memorized: boolean
}

/** ENT-002 */
export interface AnswerSection {
  question_id: string
  section_order: number
  criterion: string
  /** Percent. The sections of one question add up to 100. */
  weight: number
  /** Markdown */
  full_text: string
  /** One keyword line per line */
  keywords: string
  source: string
}

/** ENT-003 */
export interface WritingTip {
  /** Empty for study advice that applies to every question type */
  question_type: QuestionType | ''
  tip_kind: TipKind
  content: string
  authority: Authority
  tip_source: string
}

/** ENT-004 */
export interface TrueFalseQuestion {
  tf_no: number
  statement: string
  is_true: boolean
}
