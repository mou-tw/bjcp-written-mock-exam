import { mount, type VueWrapper } from '@vue/test-utils'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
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
    global: { plugins: [createPinia(), PrimeVue] },
  })
}

function button(screen: VueWrapper, name: string) {
  const found = screen.findAll('button').find((element) => element.text().includes(name))
  if (!found) throw new Error(`No button named ${name}`)
  return found
}

// jsdom has no layout, so it lacks the observer PrimeVue uses to place the line under a tab.
beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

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

  it('US_001_E4_shows_only_the_question_and_disables_the_modes_when_there_is_no_answer', async () => {
    const screen = openScreen(
      [
        question({ question_id: 'F1', title: 'Hops' }),
        question({
          question_id: 'F2',
          title: 'Water',
          prompt: 'Discuss brewing water.',
          minutes: 15,
          group_order: 2,
          answer_status: '尚無範本',
        }),
      ],
      [section({ question_id: 'F1' })],
    )
    await button(screen, 'Water').trigger('click')

    const shown = screen.get('article')
    expect(shown.text().replace(/\s+/g, '')).toBe(
      'F2Water題目內容Discussbrewingwater.建議作答時間：15分鐘' +
        '完整版關鍵字提示只看題目這題還沒有範本',
    )
    const modes = shown.findAll('[role="tab"]')
    expect(modes.map((mode) => mode.text())).toEqual(['完整版', '關鍵字提示', '只看題目'])
    for (const mode of modes) {
      expect(mode.attributes()).toHaveProperty('disabled')
      expect(mode.attributes('aria-selected')).toBe('false')
    }
  })

  it('ISSUE_4_returns_to_the_full_answer_whenever_a_question_is_picked', async () => {
    const screen = openScreen(
      [
        question({ question_id: 'F1', title: 'Hops' }),
        question({ question_id: 'F2', title: 'Water', group_order: 2 }),
      ],
      [
        section({ question_id: 'F1', full_text: 'Hops answer.' }),
        section({ question_id: 'F2', full_text: 'Water answer.' }),
      ],
    )

    // The draft does the same when the question already on screen is picked again.
    for (const title of ['Water', 'Water', 'Hops']) {
      await button(screen, '只看題目').trigger('click')
      expect(screen.get('article').text()).not.toContain('answer.')
      await button(screen, title).trigger('click')
      expect(screen.get('article').text()).toContain(`${title} answer.`)
      expect(button(screen, '完整版').attributes('aria-selected')).toBe('true')
    }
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

  it('C_08_marks_questions_and_answers_as_english_and_the_interface_as_chinese', async () => {
    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops', prompt: 'Discuss hops.' })],
      [
        section({
          question_id: 'F1',
          criterion: 'Aroma',
          full_text: 'Floral.',
          keywords: 'citrus',
        }),
      ],
    )
    // The page itself is zh-Hant, so anything outside lang="en" is read as Chinese.
    const english = () => screen.findAll('[lang="en"]').map((element) => element.text())

    expect(english()).toEqual(['Hops', 'Hops', 'Discuss hops.', 'Aroma', 'Floral.'])
    await button(screen, '關鍵字提示').trigger('click')
    expect(english()).toEqual(['Hops', 'Hops', 'Discuss hops.', 'Aroma', 'citrus'])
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

  // Marks a question, then replaces what the browser kept, so the test does not know the key.
  async function memorizeThenRewriteSaved(rewrite: (saved: string) => string) {
    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops' })],
      [section({ question_id: 'F1' })],
    )
    await button(screen, '標為背熟').trigger('click')
    screen.unmount()
    expect(localStorage.length).toBe(1)
    const key = localStorage.key(0)!
    localStorage.setItem(key, rewrite(localStorage.getItem(key)!))
  }

  it.each<[string, (saved: string) => string]>([
    ['cut_off', (saved) => saved.slice(0, -5)],
    ['not_an_object', () => '"F1"'],
    ['without_a_list', (saved) => JSON.stringify({ version: JSON.parse(saved).version })],
    ['with_a_wrong_list', (saved) => saved.replace('["F1"]', '"F1"')],
    ['with_a_wrong_id', (saved) => saved.replace('["F1"]', '["F1",null]')],
    ['of_unknown_version', (saved) => JSON.stringify({ ...JSON.parse(saved), version: 999 })],
  ])('ISSUE_5_treats_saved_data_%s_as_nothing_memorized', async (_, rewrite) => {
    await memorizeThenRewriteSaved(rewrite)

    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops' })],
      [section({ question_id: 'F1' })],
    )
    expect(screen.text()).not.toContain('已背熟')
    await button(screen, '標為背熟').trigger('click')
    expect(screen.get('article').text()).toContain('已背熟')
  })

  // Every openScreen has its own store, like a browser tab. Both share localStorage.
  function openTab() {
    return openScreen(
      [
        question({ question_id: 'F1', title: 'Hops' }),
        question({ question_id: 'F2', title: 'Water', group_order: 2 }),
      ],
      [section({ question_id: 'F1' }), section({ question_id: 'F2' })],
    )
  }
  const memorizedInList = (screen: VueWrapper) =>
    screen
      .findAll('aside li')
      .filter((item) => item.text().includes('已背熟'))
      .map((item) => item.text().slice(0, 2))

  it.each<[string, ('getItem' | 'setItem')[]]>([
    ['storage', ['getItem', 'setItem']],
    ['writes', ['setItem']],
  ])('ISSUE_5_keeps_working_when_the_browser_refuses_%s', async (_, refused) => {
    for (const method of refused) {
      vi.spyOn(Storage.prototype, method).mockImplementation(() => {
        throw new DOMException('Refused', 'SecurityError')
      })
    }
    const screen = openTab()

    await button(screen, '標為背熟').trigger('click')
    expect(screen.get('article').text()).toContain('已背熟')
    await button(screen, 'Water').trigger('click')
    await button(screen, '標為背熟').trigger('click')
    expect(memorizedInList(screen)).toEqual(['F1', 'F2'])
    await button(screen, '改回還沒背熟').trigger('click')
    expect(memorizedInList(screen)).toEqual(['F1'])
  })

  it('ISSUE_5_keeps_marks_made_in_another_tab', async () => {
    const [first, second] = [openTab(), openTab()]
    await button(first, '標為背熟').trigger('click')
    await button(second, 'Water').trigger('click')
    await button(second, '標為背熟').trigger('click')

    expect(memorizedInList(openTab())).toEqual(['F1', 'F2'])
  })

  it('ISSUE_5_shows_marks_made_in_another_tab', async () => {
    const [first, second] = [openTab(), openTab()]
    await button(first, '標為背熟').trigger('click')
    // The browser sends this to the other tabs; jsdom has only one window.
    window.dispatchEvent(new StorageEvent('storage', { key: localStorage.key(0) }))
    await nextTick()

    expect(memorizedInList(second)).toEqual(['F1'])
    expect(second.get('article').text()).toContain('改回還沒背熟')
  })

  it('ISSUE_5_a_question_without_an_answer_cannot_be_memorized', async () => {
    // Even when it was memorized while it still had an answer.
    await memorizeThenRewriteSaved((saved) => saved)

    const screen = openScreen(
      [question({ question_id: 'F1', title: 'Hops', answer_status: '尚無範本' })],
      [],
    )
    expect(screen.get('article h2').text()).toContain('Hops')
    expect(screen.text()).not.toMatch(/背熟/)
  })
})
