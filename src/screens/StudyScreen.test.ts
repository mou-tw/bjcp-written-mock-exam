import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import { describe, expect, it } from 'vitest'
import type { AnswerSection, Question } from '../content/types'
import StudyScreen from './StudyScreen.vue'

function question(fields: Partial<Question> & Pick<Question, 'question_id' | 'title'>): Question {
  return {
    question_type: '原料與製程',
    study_group: '固定申論',
    prompt: `Discuss ${fields.title}.`,
    group_order: 1,
    minutes: 12,
    answer_status: '已有範本',
    is_memorized: false,
    ...fields,
  }
}

function section(
  fields: Partial<AnswerSection> & Pick<AnswerSection, 'question_id'>,
): AnswerSection {
  return {
    section_order: 1,
    criterion: 'Definition',
    weight: 100,
    full_text: 'Full answer.',
    keywords: 'keyword',
    source: 'Study Guide p.1',
    ...fields,
  }
}

function openScreen(questions: Question[], answerSections: AnswerSection[]) {
  return mount(StudyScreen, {
    props: { questions, answerSections },
    global: { plugins: [PrimeVue] },
  })
}

describe('study screen', () => {
  it('ISSUE_3_opens_the_first_question_in_study_order_that_has_an_answer', () => {
    const screen = openScreen(
      [
        question({ question_id: 'R1', title: 'Porter', study_group: '配方' }),
        question({ question_id: 'F2', title: 'Water', group_order: 2 }),
        question({ question_id: 'F1', title: 'Hops', answer_status: '尚無範本' }),
      ],
      [
        section({ question_id: 'R1', full_text: 'Porter answer.' }),
        section({ question_id: 'F2', full_text: 'Water answer.' }),
      ],
    )

    const answer = screen.get('article')
    expect(answer.get('h2').text()).toMatch(/^F2\s+Water$/)
    expect(answer.text()).toContain('Water answer.')
    expect(answer.text()).not.toContain('Porter answer.')
  })

  it('US_001_E9_marks_questions_without_an_answer_in_the_list', () => {
    const screen = openScreen(
      [
        question({ question_id: 'F1', title: 'Hops' }),
        question({
          question_id: 'F2',
          title: 'Water',
          group_order: 2,
          answer_status: '尚無範本',
        }),
      ],
      [section({ question_id: 'F1' })],
    )

    const inList = (title: string) =>
      screen.findAll('aside button').find((button) => button.text().includes(title))
    expect(inList('Water')?.text()).toContain('尚無範本')
    expect(inList('Hops')?.text()).not.toContain('尚無範本')
  })

  it('US_001_E5_shows_the_source_below_every_section', () => {
    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops' })],
      [
        section({
          question_id: 'F1',
          section_order: 2,
          full_text: 'Second part.',
          source: 'Style Guidelines p.20',
        }),
        section({ question_id: 'F1', full_text: 'First part.', source: 'Study Guide p.43' }),
      ],
    )

    expect(screen.get('article').text()).toMatch(
      /First part\.\s*出處：Study Guide p\.43[^]*Second part\.\s*出處：Style Guidelines p\.20/,
    )
  })

  it('C_08_marks_questions_and_answers_as_english_and_the_interface_as_chinese', () => {
    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops', prompt: 'Discuss hops.' })],
      [section({ question_id: 'F1', criterion: 'Aroma', full_text: 'Floral.' })],
    )
    // The page itself is zh-Hant, so anything outside lang="en" is read as Chinese.
    const english = screen.findAll('[lang="en"]').map((element) => element.text())

    expect(english).toEqual(['Hops', 'Hops', 'Discuss hops.', 'Aroma', 'Floral.'])
    for (const text of ['題目清單', '固定申論（1 題）', '題目內容', '建議作答時間：12 分鐘']) {
      expect(screen.text()).toContain(text)
    }
  })

  it('ISSUE_3_formats_markdown_answers_and_keeps_single_line_breaks', () => {
    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops' })],
      [
        section({
          question_id: 'F1',
          full_text: [
            'Irish Stout: Guinness Draught',
            'American Stout: **Sierra Nevada**',
            '',
            '- bullet',
            '',
            '1. numbered',
            '',
            '| WHEN | WHAT |',
            '|---|---|',
            '| boil | moss |',
          ].join('\n'),
        }),
      ],
    )

    const answer = screen.get('article')
    expect(answer.html()).toMatch(/Irish Stout: Guinness Draught<br>\s*American Stout: /)
    expect(answer.get('strong').text()).toBe('Sierra Nevada')
    expect(answer.get('ul li').text()).toBe('bullet')
    expect(answer.get('ol li').text()).toBe('numbered')
    expect(answer.findAll('th').map((cell) => cell.text())).toEqual(['WHEN', 'WHAT'])
    expect(answer.findAll('td').map((cell) => cell.text())).toEqual(['boil', 'moss'])
  })

  it('ISSUE_3_shows_embedded_html_as_text_instead_of_running_it', () => {
    const html = '<img src="x" onerror="alert(1)">'
    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops' })],
      [section({ question_id: 'F1', full_text: `Before ${html}\n\n${html}` })],
    )

    expect(screen.find('article img').exists()).toBe(false)
    expect(screen.get('article').text()).toContain(`Before ${html}`)
  })
})
