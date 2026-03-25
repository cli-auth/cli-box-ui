import { expect, test } from '@playwright/test'

test('renders admin login shell', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Sign in to the server console' })).toBeVisible()
})
