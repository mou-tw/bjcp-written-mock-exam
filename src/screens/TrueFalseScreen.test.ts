import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import { expect, it } from 'vitest'
import type { TrueFalseQuestion } from '../content/types'
import TrueFalseScreen from './TrueFalseScreen.vue'

const testQuestions: TrueFalseQuestion[] = [
  { tf_no: 7, statement: 'A test statement that is true.', is_true: true },
  { tf_no: 30, statement: 'A test statement that is false.', is_true: false },
  { tf_no: 92, statement: 'Another test statement that is true.', is_true: true },
]

const openScreen = (trueFalseQuestions = testQuestions) =>
  mount(TrueFalseScreen, { props: { trueFalseQuestions }, global: { plugins: [PrimeVue] } })

const button = (within: VueWrapper | DOMWrapper<Element>, name: string) => {
  const found = within.findAll('button').find((b) => b.text() === name)
  if (!found) throw new Error(`No button named ${name}`)
  return found
}

/** Questions come in random order, so find the row by its statement. */
const answer = async (screen: VueWrapper, question: TrueFalseQuestion, name: '對' | '錯') => {
  const row = screen.findAll('tbody tr').find((r) => r.text().includes(question.statement))
  if (!row) throw new Error(`No row for ${question.tf_no}`)
  await button(row, name).trigger('click')
  return button(row, name)
}

const ears = (screen: VueWrapper, id: string) => screen.get(`[data-ears~="${id}"]`)

it('US_005_E4_shows_answered_count_without_right_answers_before_submitting', async () => {
  const screen = openScreen()
  await button(screen, '抽 20 題').trigger('click')
  expect(ears(screen, 'US-005-E4').text()).toBe('已回答 0／3')

  const picked = await answer(screen, testQuestions[1]!, '對')
  expect(picked.attributes('aria-pressed')).toBe('true')
  expect(ears(screen, 'US-005-E4').text()).toBe('已回答 1／3')

  // Changing an answer does not count twice.
  await answer(screen, testQuestions[1]!, '錯')
  expect(picked.attributes('aria-pressed')).toBe('false')
  await answer(screen, testQuestions[0]!, '錯')
  expect(ears(screen, 'US-005-E4').text()).toBe('已回答 2／3')
  expect(screen.text()).not.toContain('正確答案')
  expect(screen.text()).not.toContain('答對')
})

it('US_005_E3_counts_unanswered_as_wrong_without_a_reminder', async () => {
  const screen = openScreen()
  await button(screen, '練全部 124 題').trigger('click')
  await answer(screen, testQuestions[0]!, '對')
  await answer(screen, testQuestions[2]!, '對')
  await button(screen, '交卷').trigger('click')

  expect(screen.text()).toContain('答對 2／3 題')
  const misses = ears(screen, 'US-005-E3').findAll('tbody tr')
  expect(misses).toHaveLength(1)
  const cells = misses[0]!.findAll('td').map((cell) => cell.text())
  expect(cells.slice(1)).toEqual(['30', 'A test statement that is false.', '沒有回答', '錯'])
})

it.each([
  ['抽 20 題', '全部答對，不會被扣分'],
  ['練全部 124 題', '全部答對'],
])('US_005_E6_shows_all_correct_after_%s', async (startButton, message) => {
  const screen = openScreen()
  await button(screen, startButton).trigger('click')
  for (const question of testQuestions)
    await answer(screen, question, question.is_true ? '對' : '錯')
  await button(screen, '交卷').trigger('click')

  expect(ears(screen, 'US-005-E6').text()).toBe(message)
  expect(screen.find('table').exists()).toBe(false)
})

it('US_005_E5_drops_the_round_when_leaving_before_submitting', async () => {
  const notStarted = '正式考試有 20 題是非題，答對不加分，答錯或沒回答每題扣 0.5 分'
  const screen = openScreen()
  await button(screen, '抽 20 題').trigger('click')
  await answer(screen, testQuestions[0]!, '對')
  screen.unmount()

  const reopened = openScreen()
  expect(ears(reopened, 'US-005-E5').text()).toContain(notStarted)
  expect(reopened.find('table').exists()).toBe(false)

  // Coming back from another site: the browser may restore the page exactly as it was left.
  await button(reopened, '抽 20 題').trigger('click')
  await answer(reopened, testQuestions[0]!, '對')
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
  await reopened.vm.$nextTick()
  expect(ears(reopened, 'US-005-E5').text()).toContain(notStarted)
  expect(reopened.find('table').exists()).toBe(false)
})

const showAll = '看全部題目和答案'

it('ISSUE_8_lists_every_question_with_its_answer_by_number', async () => {
  // Shuffled, so the order cannot come from the content.
  const screen = openScreen([testQuestions[2]!, testQuestions[0]!, testQuestions[1]!])
  await button(screen, showAll).trigger('click')

  const rows = screen.findAll('tbody tr').map((r) => r.findAll('td').map((cell) => cell.text()))
  expect(rows).toEqual([
    ['7', 'A test statement that is true.', '對'],
    ['30', 'A test statement that is false.', '錯'],
    ['92', 'Another test statement that is true.', '對'],
  ])

  await button(screen, '抽 20 題').trigger('click')
  expect(ears(screen, 'US-005-E4').text()).toBe('已回答 0／3')
  expect(screen.text()).not.toContain('正確答案')
})

it('ISSUE_8_offers_the_answers_only_before_and_after_a_round', async () => {
  const offered = () => screen.findAll('button').some((b) => b.text() === showAll)
  const screen = openScreen()
  expect(offered()).toBe(true)
  await button(screen, '抽 20 題').trigger('click')
  expect(offered()).toBe(false)
  await button(screen, '交卷').trigger('click')
  await button(screen, showAll).trigger('click')
  expect(screen.findAll('tbody tr')).toHaveLength(3)
})

it('ISSUE_6_ISSUE_8_disables_every_button_without_questions', () => {
  const screen = openScreen([])
  expect(screen.text()).toContain('還沒有是非題')
  for (const name of ['抽 20 題', '練全部 124 題', showAll])
    expect(button(screen, name).attributes()).toHaveProperty('disabled')
})
