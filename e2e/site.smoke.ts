import { expect, test } from '@playwright/test'

test('C_09_home_opens_with_the_published_content', async ({ page }) => {
  await page.goto('./')
  const main = page.getByRole('main')
  for (const group of [
    '固定申論（7 題）',
    '啤酒特性（14 題）',
    '配方（12 題）',
    '風格比較（91 題）',
  ]) {
    await expect(main.getByRole('button', { name: group })).toBeVisible()
  }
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
