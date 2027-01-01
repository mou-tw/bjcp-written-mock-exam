import { expect, test } from '@playwright/test'

test('US_001_E1_studies_the_kraeusening_question', async ({ page }) => {
  await page.goto('./')
  const list = page.getByRole('complementary', { name: '題目清單' })
  const answer = page.getByRole('article')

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
    await expect(sections.getByRole('heading')).toHaveText([
      'Kräusening（30%）',
      'Adding gypsum（30%）',
      'Fining（40%）',
    ])
    await expect(sections.nth(0)).toContainText('add freshly fermenting wort')
    await expect(sections.nth(1)).toContainText('gypsum = calcium sulfate')
    await expect(sections.nth(2)).toContainText('clearer beer, less chill haze')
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
