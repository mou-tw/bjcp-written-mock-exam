import { describe, expect, it } from 'vitest'
import { answerSections, questions, trueFalseQuestions, writingTips } from './index'
import { groupQuestions } from './study'
import type { Question } from './types'

function countBy<T>(items: readonly T[], key: (item: T) => string) {
  const counts: Record<string, number> = {}
  for (const item of items) counts[key(item)] = (counts[key(item)] ?? 0) + 1
  return counts
}

const isFilled = (value: unknown) => typeof value === 'string' && value.trim() !== ''

// The other part of C-05, 已背熟 surviving a closed page, is in the US-001 main flow.
describe('published content', () => {
  it('C_05_C_10_C_11_has_answers_for_all_124_questions_and_124_true_false', () => {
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

  it('BR_02_questions_are_grouped_and_sorted_in_study_order', () => {
    // Shuffled, so the order cannot come from the file.
    const groups = groupQuestions([...questions].reverse())

    expect(groups.map((g) => [g.name, g.questions.length])).toEqual([
      ['固定申論', 7],
      ['啤酒特性', 14],
      ['配方', 12],
      ['風格比較', 91],
    ])
    // 固定申論 follows the official question numbers.
    expect(groups[0]?.questions.map((q) => q.question_id)).toEqual([
      'T3',
      'T4',
      'T8',
      'T9',
      'T11',
      'T13',
      'T15',
    ])
    for (const group of groups) {
      expect(group.questions.map((q) => q.group_order)).toEqual(
        Array.from({ length: group.questions.length }, (_, i) => i + 1),
      )
    }

    // 風格比較: the three styles that come up most often in the question bank come first.
    const stylesOf = (q: Question) => q.title.split(' / ')
    const comparisons = groups[3]?.questions ?? []
    expect(comparisons.filter((q) => stylesOf(q).length !== 3)).toEqual([])
    const appearances = countBy(comparisons.flatMap(stylesOf), (style) => style)
    const totals = comparisons.map((q) =>
      stylesOf(q).reduce((sum, style) => sum + (appearances[style] ?? 0), 0),
    )
    expect(totals).toEqual([...totals].sort((a, b) => b - a))
  })

  it('BR_05_every_question_describes_the_same_style_word_for_word', () => {
    const comparisons = new Set(
      questions.filter((q) => q.study_group === '風格比較').map((q) => q.question_id),
    )
    // A description starts with a line that holds only the bold style name.
    const descriptions = answerSections
      .filter((s) => comparisons.has(s.question_id) && s.section_order === 1)
      .flatMap((s) => s.full_text.split(/^(?=\*\*[^*\n]+\*\*$)/m))
      .map((text) => text.trim())
    expect(descriptions).toHaveLength(91 * 3)

    const byStyle = new Map<string, Set<string>>()
    for (const text of descriptions) {
      const style = text.split('\n', 1)[0] ?? ''
      expect(style).toMatch(/^\*\*.+\*\*$/)
      byStyle.set(style, (byStyle.get(style) ?? new Set()).add(text))
    }
    const inconsistent = [...byStyle].filter(([, texts]) => texts.size > 1)
    expect(inconsistent.map(([style]) => style)).toEqual([])
  })

  it('BR_06_every_question_has_the_suggested_time_of_its_type', () => {
    const minutes = { 風格比較: 18, 配方: 20, 啤酒特性: 15, 原料與製程: 12 }
    const wrong = questions.filter(
      (q) =>
        // The 啤酒特性 group practises one characteristic at a time.
        q.minutes !== (q.study_group === '啤酒特性' ? 5 : minutes[q.question_type]),
    )
    expect(wrong).toEqual([])
  })
})
