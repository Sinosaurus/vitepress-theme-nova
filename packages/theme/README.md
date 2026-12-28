# vitepress-theme-nova

可组合的 VitePress 2 主题：**Mermaid / 图片预览、Vue 组件展示与多文件源码、左上角导航标签**。

主题工厂为 `createNovaTheme`。完整文档、示例与验证记录见仓库 [Sinosaurus/vitepress-theme-nova](https://github.com/Sinosaurus/vitepress-theme-nova)。

## 安装

```sh
npm install -D vitepress-theme-nova vitepress@2.0.0-alpha.19 vue@3.5.43
```

### 依赖要求

| 依赖 | 版本要求 | 安装方式 |
| --- | --- | --- |
| Node.js | `>=22.12.0` | 自备 |
| `vitepress` | `^2.0.0-0` | **peer，需自行安装** |
| `vue` | `^3.5.0` | **peer，需自行安装** |
| `mermaid` | `11.17.2` | 随本包自动安装 |
| `vitepress-demo-plugin` | `1.8.0` | 随本包自动安装 |
| `vitepress-plugin-mermaid-image-preview` | `0.1.2` | 随本包自动安装 |
| `@vue/repl` | `4.7.2` | 随本包自动安装（在线调试，按需加载） |
| `es-module-shims` | `1.5.18` | 随本包自动安装（在线调试预览） |

`vitepress` 与 `vue` 是 peerDependencies，不会自动装进你的工程。VitePress 2 仍是 alpha，alpha 之间 API 会变，版本必须与上表一致，混用可能直接构建失败。

## 接入

`docs/.vitepress/config.mts`：

```ts
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { themeMarkdown, themeViteConfig } from 'vitepress-theme-nova/node'

export default defineConfig({
  vite: themeViteConfig(),
  markdown: {
    config(md) {
      themeMarkdown(md, {
        demoRoot: fileURLToPath(new URL('../examples', import.meta.url)),
        // 图表里用到 <br/> 换行时必须开启，详见下一节
        mermaidNativeLabels: true,
      })
    },
  },
  themeConfig: { navTags: ['v0.1', '组件库'] },
})
```

`docs/.vitepress/theme/index.ts`：

```ts
export { default } from 'vitepress-theme-nova'
```

`docs/.vitepress/theme/index.css`：

```css
@import 'vitepress-theme-nova/style.css';
```

## 全宽模式与响应式

在页面 frontmatter 开启全宽：

```yaml
---
fullWidth: true
---
```

或在 `themeConfig` 中设置 `fullWidth: true` 作为全站默认值，再用页面级 `fullWidth: false` 关闭个别页面；也可以使用 VitePress 的 `pageClass: nova-full`。

全宽模式解除 VitePress 默认的 688px 正文宽度与 1440px 布局宽度限制，把空间留给正文和组件示例，右侧「本页目录」保持显示（低于 1280px 时按 VitePress 默认行为收起）。屏幕宽度小于 640px 时自动收紧正文内边距、demo 预览内边距，并允许示例区域横向滚动，避免宽图/宽容器把整页撑出横向滚动条。

## 示例全屏与在线调试

每个 `<demo>` 右上角自动出现两个按钮：

- **全屏**：使用浏览器原生 Fullscreen API 放大示例，按 Esc 或再次点击退出。
- **编辑源码**：以占满视口的在线工作区打开基于 `@vue/repl` 的编辑器，可直接修改 Vue SFC（含多文件）并实时预览。编辑器与 Vue 运行时按需从站点自身资源加载，不依赖外部 CDN。

编辑器与示例预览共享同一个全屏状态：在编辑器右上角可切换「全屏 / 退出全屏」，在全屏预览中点击编辑后，关闭编辑器仍停留在放大的示例视图。在线调试只存在于浏览器端，不会写回仓库源码。交互式拓扑等示例可以直接用 `<demo vue="TopologyGraph.vue" />` 嵌入，画图工具选型见[画图工具怎么选](https://github.com/Sinosaurus/vitepress-theme-nova/blob/main/docs/guide/diagrams.md)。

### 扩展在线调试

通过 `createNovaTheme({ demoEditor })` 可以让在线编辑器认识业务组件库的浏览器 ESM、共享辅助文件和预览样式，无需覆写主题组件：

```ts
import { withBase } from 'vitepress'
import { createNovaTheme } from 'vitepress-theme-nova'
import sharedHelper from '../demos/_shared-helper.ts?raw'

export default createNovaTheme({
  demoEditor: {
    importMap: () => ({
      '@acme/ui': `${window.location.origin}${withBase('/repl-libs/acme-ui.js')}`,
    }),
    extraFiles: { '_shared-helper.ts': sharedHelper },
    previewHeadHTML: '<style>:root { --acme-demo-accent: #187f64; }</style>',
  },
})
```

| 选项 | 说明 |
| --- | --- |
| `demoEditor.enabled` | 是否显示「编辑源码」按钮，默认 `true` |
| `demoEditor.importMap` | 追加到 `@vue/repl` 预览 importMap 的条目；同名键覆盖内置条目。可传对象或函数，函数在浏览器端调用，便于用 `window.location.origin` / `withBase` 拼同源地址 |
| `demoEditor.extraFiles` | 共享源码文件，如 `{ '_shared-helper.ts': rawCode }`。只注入被示例直接或间接引用的文件；示例自带同名文件优先。键是相对 `demoRoot` 的路径 |
| `demoEditor.previewHeadHTML` | 注入预览 iframe `<head>` 的 HTML，可用于注入主题 CSS 变量 |

## 多实现 Tab 切换（`demo-tabs`）

使用 `::: demo-tabs` 容器可以将同一场景下的多种实现（如原生 JS、Vue 3、React）收拢到同一个一体化外框下切换展示：

```markdown
::: demo-tabs sync="framework"
@tab 原生 JS (@kaiyangjs/canvas)
<demo vue="examples/dag-native.vue" title="原生 JS 实现" />

@tab Vue 3 (@kaiyangjs/vue)
<demo vue="examples/dag-vue.vue" title="Vue 3 实现" />
:::
```

- **按需挂载**：只渲染当前激活的 Tab 面板，避免同一页面同时初始化多个画布/重型组件。
- **全局联动同步（可选）**：传入 `sync="group"`（或简写 `::: demo-tabs group`）后，按 Tab 标题同步同组所有实例并持久化到 `localStorage`。
- **完整保留示例能力**：每个 Tab 内部继续使用 `<demo />`，全屏查看、在线编辑、代码展开与复制以及 HMR 依赖追踪均自动生效。
- 也可以直接在 Markdown / Vue 中使用已全局注册的 `<NovaDemoTabs :tabs="['A', 'B']" sync="group">` 组件（插槽名为 `#tab-0`、`#tab-1` 等）。

## Mermaid 换行标签（常见故障）

Mermaid 默认用 HTML 标签渲染节点文字，遇到 `<br/>` 时会输出**未闭合的 `<br>`**。预览插件用严格的 XML 解析校验 SVG，解析失败就会在页面上显示：

> Mermaid 渲染失败：Mermaid 返回的 SVG 无效

开启 `mermaidNativeLabels: true` 后，Mermaid 改用原生 SVG `<text>` 标签，输出始终是合法 XML，图表恢复正常。

取舍说明：

- 只含普通文字的图表两种模式都能渲染，不受影响。
- 开启后不允许 HTML 富文本标签（`<b>`、`<span style>` 等），富文本会退化成纯文本；既需要富文本又需要换行时，请用 Mermaid 的 `\n` 而不是 `<br/>`。
- 未开启时若检测到 `<br/>`，本包会在构建期打印一条 `[vitepress-theme-nova]` 警告，不必等到浏览器里才发现失败。

## 组件示例

示例路径**相对 `demoRoot`**，一个标签独占一个 HTML 块：

```html
<demo vue="Counter.vue" vueFiles="['Counter.vue', 'helpers.ts']" />
```

第一版使用严格 Vue-only 字面量语法，不支持 `:vueFiles` 表达式、其他框架、路径越界和任意外部 Playground。`demoRoot` 应只包含允许公开给文档读者的源码。

## 已知限制

- 上游弹窗使用原生 `<dialog>`，**Chrome 90 不支持**；不承诺兼容老浏览器。
- 真实 ARM 性能、物理断网、完全离线安装需分别验收。
- Demo 插件在客户端用 Shiki 高亮，体积尚未优化；无需 CDN，但不是极小首屏方案。

## License

[MIT](./LICENSE) © 2026 Sinosaurus
