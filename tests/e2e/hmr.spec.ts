import { expect, test } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'

// Run in isolation: this test temporarily edits fixtures and restores both files.
test('Vue and TS changes update runtime and displayed source without manual reload', async ({ page }) => {
  const vueFile = 'docs/examples/Counter.vue'
  const tsFile = 'docs/examples/helpers.ts'
  const originalVue = await readFile(vueFile, 'utf8')
  const originalTs = await readFile(tsFile, 'utf8')
  try {
    await page.goto('/components')
    await expect(page.getByTestId('counter-value')).toHaveText('0')
    await expect(page.locator('.iris-mermaid img')).toHaveCount(1)
    await expect.poll(() => page.locator('.iris-mermaid img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await writeFile(vueFile, originalVue.replace('每一次点击，都看得见。', 'Vue HMR 验证已更新。'))
    await expect(page.getByRole('heading', { name: 'Vue HMR 验证已更新。' })).toBeVisible()
    const demo = page.locator('.vitepress-demo-plugin__container').first()
    await demo.locator('svg.lucide-code').click()
    await expect(demo.locator('pre code')).toContainText('Vue HMR 验证已更新。')
    await writeFile(tsFile, originalTs.replace('current + 1', 'current + 2'))
    // Wait for the changed source to reach the page before clicking the new logic.
    // Page HMR may recreate the source panel, so reopen/select inside the retry.
    await expect(async () => {
      const expand = demo.locator('svg.lucide-code')
      if (await expand.count()) await expand.click({ timeout: 1_000 })
      await demo.locator('.vitepress-demo-plugin-file-tabs').getByText('helpers.ts', { exact: true }).click({ timeout: 1_000 })
      await expect(demo.locator('pre code')).toContainText('return current + 2', { timeout: 1_000 })
    }).toPass({ timeout: 15_000 })
    await page.getByRole('button', { name: '重置', exact: true }).click()
    await page.getByRole('button', { name: '增加计数' }).click()
    await expect(page.getByTestId('counter-value')).toHaveText('2')
  } finally {
    await writeFile(vueFile, originalVue)
    await writeFile(tsFile, originalTs)
  }
})
