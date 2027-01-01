import { expect, test } from '@playwright/test'

test('C_09_home_opens_with_the_published_content', async ({ page }) => {
  await page.goto('./')
  const main = page.getByRole('main')
  await expect(main).toContainText('申論題 124 題')
  await expect(main).toContainText('範本 384 段')
  await expect(main).toContainText('是非題 124 題')
})

for (const [screen, path, heading] of [
  ['study', './', '背範本'],
  ['true_false', './#/true-false', '練是非題'],
  ['direction', './#/direction', '準備方向'],
] as const) {
  test(`C_09_reloading_${screen}_screen_does_not_404`, async ({ page }) => {
    await page.goto(path)
    const response = await page.reload()
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  })
}
