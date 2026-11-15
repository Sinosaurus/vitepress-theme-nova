---
navTags:
  - text: 标签
    tone: brand
  - text: 可配置
    tone: neutral
---
# 左上角标签

标签位于站点 Logo、标题旁边。默认用于版本、状态或文档分类，当前页左上角就是实际示例。

## 全站配置

```ts
import { defineConfig } from 'vitepress'
import type { ThemeConfig } from '@sinosaurus/vitepress-theme'

export default defineConfig<ThemeConfig>({
  themeConfig: {
    navTags: [
      { text: 'v0.1', tone: 'neutral' },
      { text: 'Beta', tone: 'warning', title: '当前为测试阶段' },
    ],
  },
})
```

也可以使用字符串数组，例如 `navTags: ['设计系统', 'v1.0']`。支持 `brand`、`neutral`、`warning` 三种配色，随明暗模式切换。

## 页面覆盖

在 Markdown 的 frontmatter 中设置同名字段即可覆盖全站标签，页面切换后自动更新：

```yaml
---
navTags:
  - text: 组件
    tone: brand
  - text: 实验性
    tone: warning
---
```

设置 `navTags: []` 可隐藏该页标签。不设置则继承全站配置。

## 展示约定

- 建议 1–2 个短标签，长文字在空间不足时截断，完整内容保留在标题提示中。
- 标签以纯文本渲染，不执行 HTML。
- 标签不带独立链接，因为 VitePress 的标题插槽位于站点首页链接内部，避免嵌套链接造成无效 HTML。
- 这是导航身份标签，不是文档筛选器或文章标签索引。如果后续需要按标签检索，可以在此基础上扩展。
