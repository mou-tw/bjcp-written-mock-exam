import { describe, expect, it } from 'vitest'
import { answerSections, questions, trueFalseQuestions, writingTips } from './index'

function countBy<T>(items: readonly T[], key: (item: T) => string) {
  const counts: Record<string, number> = {}
  for (const item of items) counts[key(item)] = (counts[key(item)] ?? 0) + 1
  return counts
}

const isFilled = (value: unknown) => typeof value === 'string' && value.trim() !== ''

// C-05 also asks for 已背熟 to survive closing the browser. US-001 adds that test.
describe('published content', () => {
  it('C_05_C_11_has_answers_for_all_124_questions_and_124_true_false', () => {
    expect(countBy(questions, (q) => q.study_group)).toEqual({
      固定申論: 7,
      啤酒特性: 14,
      配方: 12,
      風格比較: 91,
    })
    expect(answerSections).toHaveLength(384)
    expect(trueFalseQuestions).toHaveLength(124)
    expect(writingTips).toHaveLength(12)

    const answered = new Set(answerSections.map((s) => s.question_id))
    expect(questions.filter((q) => !answered.has(q.question_id))).toEqual([])
    expect(questions.filter((q) => q.answer_status !== '已有範本')).toEqual([])
  })

  it('BR_03_every_required_field_is_filled_including_sources', () => {
    const incomplete = [
      ...questions.filter(
        (q) =>
          ![q.question_id, q.title, q.prompt].every(isFilled) ||
          !(q.group_order >= 1) ||
          !(q.minutes > 0) ||
          typeof q.is_memorized !== 'boolean',
      ),
      ...answerSections.filter(
        (s) =>
          ![s.question_id, s.criterion, s.full_text, s.keywords, s.source].every(isFilled) ||
          !(s.section_order >= 1) ||
          !(s.weight > 0),
      ),
      ...writingTips.filter((t) => ![t.content, t.tip_source].every(isFilled)),
      ...trueFalseQuestions.filter(
        (t) => !(t.tf_no >= 1) || !isFilled(t.statement) || typeof t.is_true !== 'boolean',
      ),
    ]
    expect(incomplete).toEqual([])
  })

  it('C_05_options_match_the_data_model', () => {
    const questionTypes = ['風格比較', '配方', '啤酒特性', '原料與製程']
    expect(questions.filter((q) => !questionTypes.includes(q.question_type))).toEqual([])
    expect(
      writingTips.filter(
        (t) =>
          !['', ...questionTypes].includes(t.question_type) ||
          !['寫法模板', '高分寫法提醒'].includes(t.tip_kind) ||
          !['官方規定', '個人經驗'].includes(t.authority),
      ),
    ).toEqual([])
  })

  it('C_05_ids_are_unique_and_every_section_belongs_to_a_question', () => {
    const ids = new Set(questions.map((q) => q.question_id))
    expect(ids.size).toBe(questions.length)
    expect(new Set(trueFalseQuestions.map((t) => t.tf_no)).size).toBe(trueFalseQuestions.length)
    expect(answerSections.filter((s) => !ids.has(s.question_id))).toEqual([])
  })

  it('C_05_section_weights_of_each_question_add_up_to_100', () => {
    const totals: Record<string, number> = {}
    for (const s of answerSections) totals[s.question_id] = (totals[s.question_id] ?? 0) + s.weight
    expect(Object.entries(totals).filter(([, total]) => total !== 100)).toEqual([])
  })
})
