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
