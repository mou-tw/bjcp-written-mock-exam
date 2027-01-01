import { expect, test } from '@playwright/test'
import trueFalseQuestions from '../docs/content/true_false.json' with { type: 'json' }

const allNumbers = trueFalseQuestions.map((q) => q.tf_no)
const rightAnswers = new Map(trueFalseQuestions.map((q) => [q.tf_no, q.is_true ? '對' : '錯']))
const opposite = (answer: string) => (answer === '對' ? '錯' : '對')
const ascending = (numbers: number[]) => [...numbers].sort((a, b) => a - b)

// BR-01 and C-01: one user without roles, so finishing without a login is the proof.
// C-02: playwright.config.ts sets the 1280px width.
test('US_005_E1_US_005_E2_US_005_E7_BR_01_C_01_C_02_practises_20_then_all_124', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('navigation').getByRole('link', { name: '練是非題' }).click()
  const main = page.getByRole('main')
  const rows = main.locator('[data-ears~="US-005-E1"] tbody tr')
  const numbersInRound = async () =>
    (await rows.locator('td:nth-child(2)').allTextContents()).map(Number)

  await main.getByRole('button', { name: '抽 20 題' }).click()
  await expect(rows).toHaveCount(20)
  const drawn = await numbersInRound()
  expect(new Set(drawn).size).toBe(20)
  expect(allNumbers).toEqual(expect.arrayContaining(drawn))

  // Answer the first three wrong and the rest right.
  const wrong = drawn.slice(0, 3)
  for (const [index, number] of drawn.entries()) {
    const right = rightAnswers.get(number)!
    const name = wrong.includes(number) ? opposite(right) : right
    await rows.nth(index).getByRole('button', { name, exact: true }).click()
  }
  await main.getByRole('button', { name: '交卷' }).click()

  const result = main.locator('[data-ears~="US-005-E2"]')
  await expect(result).toContainText('答對 17 題，會被扣 1.5 分')
  const misses = result.locator('tbody tr')
  await expect(misses).toHaveCount(3)
  for (const [index, number] of wrong.entries()) {
    const right = rightAnswers.get(number)!
    const cells = misses.nth(index).locator('td')
    await expect(cells.nth(1)).toHaveText(String(number))
    await expect(cells.nth(3)).toHaveText(opposite(right))
    await expect(cells.nth(4)).toHaveText(right)
  }

  await main.getByRole('button', { name: '練全部 124 題' }).click()
  await expect(rows).toHaveCount(124)
  const all = await numbersInRound()
  expect(ascending(all)).toEqual(ascending(allNumbers))
  expect(all).not.toEqual(ascending(all))

  await main.getByRole('button', { name: '交卷' }).click()
  await expect(result).toContainText('答對 0／124 題')
  await expect(result).not.toContainText('扣')
})
