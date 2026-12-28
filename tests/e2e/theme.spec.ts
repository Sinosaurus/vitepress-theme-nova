import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const themeVersion = (JSON.parse(readFileSync(new URL('../../packages/theme/package.json', import.meta.url), 'utf8')) as { version: string }).version
const docsTags = `v${themeVersion}主题`

async function openSources(page: Page) {
  const demo = page.locator('.vitepress-demo-plugin__container').first()
  await demo.locator('svg.lucide-code').click()
  await expect(demo.locator('.vitepress-demo-plugin-source')).toBeVisible()
  return demo
}

test('tags follow route, remain visible on narrow screens, and back navigation works', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Nova')
  await expect(page.locator('.VPNavBarTitle .title')).toContainText('Nova')
  await expect(page.locator('.st-nav-tags')).toHaveText(docsTags)
  await page.getByRole('link', { name: '探索组件演示' }).click()
  await expect(page.locator('.st-nav-tags')).toHaveText('DemoVue 3')
  expect(await page.locator('.st-nav-tag').evaluateAll(tags => tags.every(el => el.scrollWidth <= el.clientWidth))).toBe(true)
  await page.goBack()
  await expect(page.locator('.st-nav-tags')).toHaveText(docsTags)
  await page.goForward()
  await expect(page.locator('.st-nav-tags')).toHaveText('DemoVue 3')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.st-nav-tags')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('counter, source tabs, copy and dark mode', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/components')
  await expect(page.getByTestId('counter-value')).toHaveText('0')
  await page.getByRole('button', { name: '增加计数' }).click({ clickCount: 2 })
  await expect(page.getByTestId('counter-value')).toHaveText('2')
  await page.getByRole('button', { name: '重置', exact: true }).click()
  await expect(page.getByTestId('counter-value')).toHaveText('0')
  const demo = await openSources(page)
  await demo.locator('.vitepress-demo-plugin-file-tabs').getByText('helpers.ts', { exact: true }).click()
  await expect(demo.locator('pre code')).toContainText('return current + 1')
  await demo.locator('svg.lucide-copy').click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('return current + 1')
  await page.locator('.VPSwitchAppearance:visible').click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(demo.locator('pre code')).toContainText('return current + 1')
  await demo.locator('svg.lucide-code-xml').click()
  await expect.poll(() => demo.locator('.vitepress-demo-plugin-source').evaluate(el => el.getBoundingClientRect().height)).toBe(0)
})

test('Mermaid has positive image sizes and modal zoom, close, focus, route cleanup', async ({ page }) => {
  await page.goto('/components')
  await page.locator('.VPNavBar').getByRole('link', { name: '图表预览', exact: true }).click()
  const images = page.locator('.iris-mermaid img')
  await expect(images).toHaveCount(2)
  const trigger = images.first()
  await expect.poll(() => trigger.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await expect.poll(() => trigger.evaluate(img => img.getBoundingClientRect().height)).toBeGreaterThan(0)
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: '图像预览' })
  await expect(dialog).toBeVisible()
  const preview = dialog.locator('.iris-stage img')
  await expect.poll(() => preview.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  const box = await preview.boundingBox()
  expect(box!.width).toBeGreaterThan(100)
  expect(box!.height).toBeGreaterThan(50)
  await dialog.getByRole('button', { name: '放大', exact: true }).click()
  await expect(dialog.locator('output')).toHaveText('125%')
  await page.keyboard.press('0')
  await expect(dialog.locator('output')).toHaveText('100%')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  // Let the dialog's async close event release the scroll lock before reopening.
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden')
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: '关闭预览' }).click()
  await expect(dialog).not.toBeVisible()
  await page.locator('img[data-preview]').click()
  await expect(dialog).toBeVisible()
  await dialog.click({ position: { x: 4, y: 100 } })
  await expect(dialog).not.toBeVisible()
  await page.locator('.VPSwitchAppearance:visible').click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect.poll(() => trigger.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await trigger.click()
  // Back to the preceding page while the modal is open, as in browser navigation.
  await page.goBack()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden')
})

test('cold browser with all off-origin requests denied renders demos and diagrams', async ({ browser, baseURL }) => {
  const base = baseURL ?? 'http://127.0.0.1:4173'
  const origin = new URL(base).origin
  const context = await browser.newContext({ baseURL: base })
  const page = await context.newPage()
  const external: string[] = []
  await context.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.protocol === 'http:' && url.origin === origin) await route.continue()
    else if (['data:', 'blob:'].includes(url.protocol)) await route.continue()
    else { external.push(url.href); await route.abort() }
  })
  await page.goto('/components')
  await page.getByRole('button', { name: '增加计数' }).click()
  await expect(page.getByTestId('counter-value')).toHaveText('1')
  const demo = await openSources(page)
  await expect(demo.locator('pre code')).toContainText('nextCount')
  await expect(page.locator('.iris-mermaid img')).toHaveCount(1)
  await page.locator('.iris-mermaid img').click()
  await expect(page.locator('dialog[open] .iris-stage img')).toBeVisible()
  expect(external).toEqual([])
  await context.close()
})


test('visual evidence for light, dark, narrow and Mermaid modal', async ({ page }, testInfo) => {
  await page.goto('/')
  await page.screenshot({ path: testInfo.outputPath('home-light.png'), fullPage: true })
  await page.goto('/components')
  await expect(page.getByTestId('counter-value')).toBeVisible()
  await openSources(page)
  await page.screenshot({ path: testInfo.outputPath('components-light.png'), fullPage: true })
  await page.locator('.VPSwitchAppearance:visible').click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.screenshot({ path: testInfo.outputPath('components-dark.png'), fullPage: true })
  await page.goto('/mermaid')
  await page.locator('.iris-mermaid img').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect.poll(() => page.locator('.iris-stage img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  await page.screenshot({ path: testInfo.outputPath('mermaid-preview.png') })
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: testInfo.outputPath('mermaid-mobile.png'), fullPage: true })
})

test('native SVG labels preserve frontmatter, override HTML labels, and work in a narrow modal', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/native-labels')
  const images = page.locator('.iris-mermaid img')
  await expect(images).toHaveCount(3)
  for (const image of await images.all()) {
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  }
  const svg = await images.nth(1).evaluate(async (img: HTMLImageElement) => fetch(img.src).then(r => r.text()))
  expect(svg).toContain('保留 YAML 标题')
  expect(svg).not.toContain('<foreignObject')
  await page.setViewportSize({ width: 390, height: 844 })
  await images.first().click()
  const dialog = page.getByRole('dialog', { name: '图像预览' })
  await expect(dialog).toBeVisible()
  const bounds = await dialog.boundingBox()
  expect(bounds!.width).toBeGreaterThan(200)
  expect(bounds!.width).toBeLessThanOrEqual(390)
  expect(bounds!.height).toBeGreaterThan(200)
  await dialog.getByRole('button', { name: '放大', exact: true }).click()
  await expect(dialog.locator('output')).toHaveText('125%')
  await dialog.getByRole('button', { name: '关闭预览' }).click()
  await expect(dialog).not.toBeVisible()
  expect(errors).toEqual([])
})

test('full-width layout, responsive overflow and demo fullscreen/live-edit controls', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.goto('/full-width')
  const full = await page.evaluate(() => {
    const content = document.querySelector('.VPDoc .content-container')!.getBoundingClientRect().width
    const aside = document.querySelector('.VPDoc .aside')
    return {
      content,
      aside: aside ? getComputedStyle(aside).display : 'none',
      outlineLinks: document.querySelectorAll('.VPDoc .aside a').length,
    }
  })
  expect(full.content).toBeGreaterThan(800)
  expect(full.aside).not.toBe('none')
  expect(full.outlineLinks).toBeGreaterThan(0)

  await page.goto('/components')
  await expect(page.locator('[aria-label="全屏查看"]')).toHaveCount(4)
  await expect(page.locator('.nova-demo-shell__toolbar').first().locator('button')).toHaveCount(2)
  await page.locator('[aria-label="全屏查看"]').first().click()
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains('nova-demo-shell') ?? false)).toBe(true)

  // Editing stays inside fullscreen; closing the editor returns to the enlarged demo.
  await page.locator('[aria-label="编辑源码"]').first().click()
  const dialog = page.locator('.nova-demo-editor')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.CodeMirror')).toBeVisible()
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true)
  await dialog.locator('.nova-demo-editor__close').click()
  await expect(dialog).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains('nova-demo-shell') ?? false)).toBe(true)
  await page.locator('[aria-label="退出全屏"]').first().click()
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false)

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/full-width')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('demoEditor extraFiles and previewHeadHTML reach the live editor', async ({ page }) => {
  await page.goto('/components')
  const editButtons = page.locator('[aria-label="编辑源码"]')
  await expect(editButtons).toHaveCount(4)
  await editButtons.nth(2).click()

  const dialog = page.locator('.nova-demo-editor')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.CodeMirror')).toBeVisible()
  await expect(dialog.locator('.vue-repl').getByText('_shared-helper.ts', { exact: true })).toBeVisible()

  const preview = page.frameLocator('.nova-demo-editor iframe')
  await expect(preview.getByTestId('shared-helper-label')).toHaveText('共享辅助文件已注入在线编辑器')
  await expect(preview.getByTestId('shared-lib-label')).toHaveText('来自 importMap 的示例模块')
  await expect.poll(() => preview.locator('.shared-helper-demo__dot').evaluate(el => getComputedStyle(el).backgroundColor))
    .toBe('rgb(24, 127, 100)')

  await dialog.locator('.nova-demo-editor__close').click()
  await expect(dialog).toHaveCount(0)
})

test('editor is a full-viewport workspace that shares fullscreen with the preview', async ({ page }) => {
  await page.goto('/components')
  await page.locator('[aria-label="编辑源码"]').first().click()
  const dialog = page.locator('.nova-demo-editor')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.CodeMirror')).toBeVisible()

  const viewport = page.viewportSize()!
  const box = (await dialog.boundingBox())!
  expect(Math.abs(box.width - viewport.width)).toBeLessThanOrEqual(1)
  expect(Math.abs(box.height - viewport.height)).toBeLessThanOrEqual(1)

  await dialog.getByRole('button', { name: '全屏', exact: true }).click()
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains('nova-demo-shell') ?? false)).toBe(true)
  await expect(dialog.getByRole('button', { name: '退出全屏', exact: true })).toBeVisible()

  await dialog.getByRole('button', { name: '关闭', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  // Closing the editor returns to the enlarged preview instead of leaving fullscreen.
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.classList.contains('nova-demo-shell') ?? false)).toBe(true)
  await page.locator('[aria-label="退出全屏"]').first().click()
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false)
})

test('wheel over the page outline scrolls the document', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/full-width')
  const outline = page.locator('.VPDoc .aside .VPDocAsideOutline')
  await expect(outline).toBeVisible()
  const box = (await outline.boundingBox())!
  const x = Math.round(box.x + box.width / 2)
  const y = Math.round(box.y + box.height / 2)
  // The pointer must be over the fixed aside container, not the document.
  expect(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.VPDoc .aside-container'), { x, y })).toBe(true)
  await page.mouse.move(x, y)
  await page.mouse.wheel(0, 400)
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(0)
})

test('demo tabs switch between multiple example implementations', async ({ page }) => {
  await page.goto('/components')
  const tabs = page.locator('.nova-demo-tabs').first()
  await tabs.scrollIntoViewIfNeeded()
  const compositionTab = tabs.getByRole('tab', { name: '组合式 API', exact: true })
  const optionsTab = tabs.getByRole('tab', { name: '选项式 API', exact: true })
  await expect(compositionTab).toHaveAttribute('aria-selected', 'true')
  await expect(optionsTab).toHaveAttribute('aria-selected', 'false')

  await expect(tabs.getByTestId('tabs-composition-value')).toHaveText('0')
  await tabs.getByRole('button', { name: '组合式 +1' }).click()
  await expect(tabs.getByTestId('tabs-composition-value')).toHaveText('1')
  await expect(tabs.getByTestId('tabs-options-value')).toHaveCount(0)

  await optionsTab.click()
  await expect(optionsTab).toHaveAttribute('aria-selected', 'true')
  await expect(compositionTab).toHaveAttribute('aria-selected', 'false')
  await expect(tabs.getByTestId('tabs-options-value')).toHaveText('0')
  await tabs.getByRole('button', { name: '选项式 +1' }).click()
  await expect(tabs.getByTestId('tabs-options-value')).toHaveText('1')
  await expect(tabs.getByTestId('tabs-composition-value')).toHaveCount(0)

  await optionsTab.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(compositionTab).toHaveAttribute('aria-selected', 'true')
})
