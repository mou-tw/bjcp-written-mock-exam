import { expect, test } from '@playwright/test'

test('C_09_home_opens_with_the_published_content', async ({ page }) => {
  await page.goto('./')
  const counts = page.getByRole('main')
  await expect(counts).toContainText('申論題 124 題')
  await expect(counts).toContainText('範本 384 段')
  await expect(counts).toContainText('是非題 124 題')
})

for (const [path, heading] of [
  ['./', '背範本'],
  ['./#/true-false', '練是非題'],
  ['./#/direction', '準備方向'],
] as const) {
  test(`C_09_reloading_${heading}_does_not_404`, async ({ page }) => {
    await page.goto(path)
    const response = await page.reload()
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
  })
}
