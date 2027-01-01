import answerSectionJson from '../../docs/content/answer_section.json'
import questionJson from '../../docs/content/question.json'
import trueFalseJson from '../../docs/content/true_false.json'
import writingTipJson from '../../docs/content/writing_tip.json'
import type { AnswerSection, Question, TrueFalseQuestion, WritingTip } from './types'

// TypeScript widens JSON strings, so the option types are asserted here and
// content.test.ts checks that the files really hold those options.
export const questions = questionJson as readonly Question[]
export const answerSections: readonly AnswerSection[] = answerSectionJson
export const writingTips = writingTipJson as readonly WritingTip[]
export const trueFalseQuestions: readonly TrueFalseQuestion[] = trueFalseJson
