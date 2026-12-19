import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

const fillLoginForm = async (page: Page, username: string, password: string): Promise<void> => {
  await page.getByRole('textbox', { name: 'ユーザー名' }).fill(username)
  await page.getByRole('textbox', { name: 'パスワード' }).fill(password)
  await page.getByRole('button', { name: 'ログイン' }).click()
}

test.describe('表面処理情報の閲覧履歴', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await fillLoginForm(page, 'general user', 'generalpassword')
    await page.getByRole('button', { name: '通知を閉じる' }).click()

    await page.locator('#history').getByRole('link', { name: '閲覧ページへ' }).click()
  })

  test('表面処理閲覧履歴ページが表示される', async ({ page }) => {
    await expect(page).toHaveURL('/sample_view_histories')
    await expect(page.getByRole('heading', { name: '表面処理閲覧履歴' })).toBeVisible()
  })
})
