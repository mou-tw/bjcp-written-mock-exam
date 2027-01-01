import { expect, test } from '@playwright/test'

test('US_001_E1_US_001_E2_US_001_E3_US_001_E10_US_001_E11_C_05_BR_01_C_01_C_02_studies_and_memorizes_the_kraeusening_question', async ({
  page,
  context,
}) => {
  await page.goto('./')
  const list = page.getByRole('complementary', { name: '題目清單' })
  const answer = page.getByRole('article')
  const criteria = ['Kräusening（30%）', 'Adding gypsum（30%）', 'Fining（40%）']

  await test.step('pick the question from the list', async () => {
    // Scrolled down first: a newly picked question has to start from its top.
    await answer.getByText('出處：').last().scrollIntoViewIfNeeded()
    await list.getByRole('button', { name: 'T9 Kräusening, Gypsum, Fining' }).click()
    await expect(
      answer.getByRole('heading', { name: 'T9 Kräusening, Gypsum, Fining' }),
    ).toBeInViewport()
    await expect(answer).toContainText('建議作答時間：12 分鐘')
  })

  await test.step('read the full answer, section by section', async () => {
    const sections = answer.locator('[data-ears~="US-001-E1"] section')
    await expect(sections.getByRole('heading')).toHaveText(criteria)
    await expect(sections.nth(0)).toContainText('add freshly fermenting wort')
    await expect(sections.nth(1)).toContainText('gypsum = calcium sulfate')
    await expect(sections.nth(2)).toContainText('clearer beer, less chill haze')
  })

  await test.step('switch to the keywords', async () => {
    await answer.getByRole('tab', { name: '關鍵字提示' }).click()
    const sections = answer.locator('section')
    await expect(sections.getByRole('heading')).toHaveText(criteria)
    await expect(
      sections.nth(1).locator('[data-ears~="US-001-E2"]').getByRole('listitem'),
    ).toHaveText([
      'calcium sulfate; Burtonizing',
      'calcium + phosphates → pH 5.1 to 5.5 → conversion, fewer tannins',
      'sulfate → stronger bitterness, drier',
      'good: British Bitters, English IPA; not: Czech Premium Pale Lager',
      'too much: astringency',
    ])
    await expect(answer).not.toContainText('add freshly fermenting wort')
    await expect(answer).not.toContainText('出處：')
  })

  await test.step('switch to the question only', async () => {
    await answer.getByRole('tab', { name: '只看題目' }).click()
    await expect(answer).toContainText('Define kräusening')
    await expect(answer).toContainText('建議作答時間：12 分鐘')
    // Nothing but the criteria and their weights is left.
    await expect(answer.locator('[data-ears~="US-001-E3"]')).toHaveText(
      /^\s*評分項目（配分）\s*Kräusening（30%）\s*Adding gypsum（30%）\s*Fining（40%）\s*$/,
    )
  })

  await test.step('mark it as memorized', async () => {
    await expect(list.getByText('已背熟')).toHaveCount(0)
    await answer.getByRole('button', { name: '標為背熟' }).click()
    await expect(answer.locator('[data-ears~="US-001-E10"]')).toContainText('已背熟')
    await expect(list.getByRole('button', { name: 'T9 ' })).toContainText('已背熟')
    await expect(list.getByText('已背熟')).toHaveCount(1)
  })

  await page.close()
  const reopened = await context.newPage()
  await reopened.goto('./')
  const reopenedItem = reopened
    .getByRole('complementary', { name: '題目清單' })
    .getByRole('button', { name: 'T9 ' })
  const reopenedAnswer = reopened.getByRole('article')

  await test.step('find it still memorized after closing the page', async () => {
    await expect(reopenedItem).toContainText('已背熟')
    await reopenedItem.click()
    await expect(reopenedAnswer.locator('[data-ears~="US-001-E10"]')).toContainText('已背熟')
  })

  await test.step('change it back to not memorized', async () => {
    await reopenedAnswer.getByRole('button', { name: '改回還沒背熟' }).click()
    await expect(reopenedAnswer.getByRole('button', { name: '標為背熟' })).toBeVisible()
    await expect(reopenedAnswer.getByText('已背熟')).toHaveCount(0)
    await expect(reopenedItem).not.toContainText('已背熟')
    await reopened.reload()
    await expect(reopenedItem).toBeVisible()
    await expect(reopenedItem).not.toContainText('已背熟')
  })
})

// Only a real browser lays out the page, so the scrolling is checked here.
test('ISSUE_3_wide_table_scrolls_inside_its_own_box', async ({ page }) => {
  await page.setViewportSize({ width: 760, height: 800 })
  await page.goto('./')
  const table = page.getByRole('region', { name: 'Body' })
  await table.evaluate((box) => box.scrollTo({ left: box.scrollWidth }))

  expect(await table.evaluate((box) => box.scrollLeft)).toBeGreaterThan(0)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0)
})
