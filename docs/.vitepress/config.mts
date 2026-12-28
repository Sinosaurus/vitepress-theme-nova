import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { defineConfig } from 'vitepress'
import type { ThemeConfig } from 'vitepress-theme-nova'
import { themeMarkdown, themeViteConfig } from 'vitepress-theme-nova/node'

const { version: themeVersion } = createRequire(import.meta.url)('../../packages/theme/package.json') as { version: string }
const demoRoot = fileURLToPath(new URL('../examples', import.meta.url))
// The same ESM file is served statically for the live editor (see theme/index.ts).
const replDemoLib = fileURLToPath(new URL('../public/repl-libs/demo-lib.js', import.meta.url))

export default defineConfig<ThemeConfig>({
  title: 'Nova',
  description: 'VitePress 2 主题 · 让组件、源码和图表在文档中相遇。',
  lang: 'zh-CN',
  cleanUrls: true,
  base: process.env.DOCS_BASE ?? '/',
  vite: {
    ...themeViteConfig(),
    resolve: { alias: { '@nova-demo/lib': replDemoLib } },
  },
  markdown: { config(md) { themeMarkdown(md, { demoRoot, mermaidNativeLabels: true }) } },
  themeConfig: {
    logo: '/logo.svg',
    navTags: [{ text: `v${themeVersion}`, tone: 'neutral' }, { text: '主题', tone: 'brand' }],
    nav: [
      { text: '开始使用', link: '/guide/getting-started' },
      { text: '组件演示', link: '/components' },
      { text: '图表预览', link: '/mermaid' },
    ],
    sidebar: [
      { text: '主题指南', items: [
        { text: '快速开始', link: '/guide/getting-started' },
        { text: '左上角标签', link: '/guide/tags' },
        { text: '全宽布局与响应式', link: '/full-width' },
        { text: '画图工具选型', link: '/guide/diagrams' },
        { text: '接入与扩展', link: '/guide/composition' },
      ] },
      { text: '交互实验室', items: [
        { text: '组件与多文件源码', link: '/components' },
        { text: 'Mermaid 与图片', link: '/mermaid' },
        { text: '验证与兼容边界', link: '/guide/validation' },
      ] },
    ],
    outline: { label: '本页目录', level: [2, 3] },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/Sinosaurus/vitepress-theme-nova' },
    ],
    docFooter: { prev: '上一页', next: '下一页' },
    returnToTopLabel: '回到顶部', sidebarMenuLabel: '菜单', darkModeSwitchLabel: '切换深色模式',
    footer: { message: 'Built on VitePress · 组件、源码与图表，一处呈现。' },
  },
})
