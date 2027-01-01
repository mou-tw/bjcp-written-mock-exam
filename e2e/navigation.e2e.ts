import { expect, test } from '@playwright/test'

test('C_03_opens_every_screen_from_the_top_menu_without_login', async ({ page }) => {
  await page.goto('./')
  const menu = page.getByRole('navigation')

  for (const name of ['練是非題', '準備方向', '背範本']) {
    await menu.getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
    await expect(menu.getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
    await expect(page).toHaveTitle(`${name}｜BJCP 筆試範本複習`)
  }
})
