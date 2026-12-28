# Nova VitePress Theme

可组合的 VitePress 2 主题：**Mermaid / 图片预览、Vue 组件展示与多文件源码、左上角导航标签**。

主题包名为 `vitepress-theme-nova`，主题工厂为 `createNovaTheme`。根工程 `vitepress-theme-nova-workspace` 仅管理开发与文档，不发布；GitHub 仓库位于 [Sinosaurus/vitepress-theme-nova](https://github.com/Sinosaurus/vitepress-theme-nova)，在线文档与交互演示见 [GitHub Pages](https://sinosaurus.github.io/vitepress-theme-nova/)。

## 运行

Node 22.12+（建议 24），npm：

```sh
npm ci
npm run dev
npm run check
npm run preview
```

## 集成了什么

- 直接依赖 [Sinosaurus/vitepress-plugin-mermaid-image-preview](https://github.com/Sinosaurus/vitepress-plugin-mermaid-image-preview) `0.1.2`：图表渲染、缩放、拖动、明暗模式与共用预览弹窗，不复制实现。
- 复用 [vitepress-demo-plugin](https://github.com/zh-lx/vitepress-demo-plugin) `1.8.0`：Vue 实例、多文件源码、代码展开与复制，统一从主题 Node 入口启用。
- 标题旁 `navTags`：全站配置、页面覆盖、三种色调、移动端截断。纯文本标签，非文章分类筛选器。
- 全宽布局：`fullWidth: true`（frontmatter 或 `themeConfig`）解除 688px 正文与 1440px 布局限制，保留右侧目录；窄屏自动收紧边距并让示例预览横向滚动。
- 示例增强：每个 `<demo>` 右上角内置**全屏查看**与**在线编辑**（`@vue/repl`，懒加载、无外部 CDN）。编辑器占满视口，并与全屏预览共享全屏状态，可在编辑器内直接切换全屏。
- 多实现 Tab 切换：`::: demo-tabs` 容器可将同一场景下的多种写法（如原生 JS、Vue 3、React 等）收拢在同一个一体化外框下切换，默认按需挂载，并支持可选 `sync` 跨示例全局同步。
- 在线调试扩展点：`createNovaTheme({ demoEditor: { importMap, extraFiles, previewHeadHTML, enabled } })`，业务组件库可以把自己的 ESM 地址、共享辅助文件和预览样式注入编辑器，无需覆写主题组件。
- `mermaidNativeLabels: true`：把 HTML 换行图切换为原生 SVG 标签，默认关闭，strict 不变。**图表里用了 `<br/>` 时必须开启**，否则渲染会报「Mermaid 返回的 SVG 无效」，见下文说明。
- Node/Client 分离入口、主题 hook/slot 组合、示例路径白名单、VitePress 原生 Markdown HMR 依赖登记。

默认普通图片仅对 `.vp-doc img[data-preview]` 开启预览，避免接管组件里的业务图片。

## 目录

```text
 packages/theme/               可复用主题包（已发布 npm）
  src/node/                   Markdown 接入、源码路径校验
  src/client/                 主题组合、Mermaid 注册
  src/components/NavTags.vue   左上角标签
  src/styles/                 主题样式
 docs/                        使用指南与真实组件示例
 tests/                       单元与浏览器回归
 .github/workflows/ci.yml      检查与构建
 .github/workflows/pages.yml   自动构建并部署文档至 GitHub Pages
```

## 消费者接入

### 安装

```sh
npm install -D vitepress-theme-nova vitepress@2.0.0-alpha.19 vue@3.5.43
```

### 依赖要求

| 依赖 | 版本要求 | 安装方式 |
| --- | --- | --- |
| Node.js | `>=22.12.0` | 自备 |
| `vitepress` | `^2.0.0-0` | **peer，需自行安装** |
| `vue` | `^3.5.0` | **peer，需自行安装** |
| `mermaid` | `11.17.2` | 随主题自动安装 |
| `vitepress-demo-plugin` | `1.8.0` | 随主题自动安装 |
| `vitepress-plugin-mermaid-image-preview` | `0.1.2` | 随主题自动安装 |

`vitepress` 和 `vue` 是 peerDependencies，不会自动装进你的工程。VitePress 2 仍是 alpha，alpha 与 alpha 之间 API 会变，版本必须与上表一致，混用可能直接构建失败。后三个是主题的运行时依赖，版本已锁定，无需手动添加。

### 配置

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

### Mermaid 换行标签（常见故障）

Mermaid 默认用 HTML 标签渲染节点文字，遇到 `<br/>` 时会输出**未闭合的 `<br>`**。预览插件用严格的 XML 解析校验 SVG，一旦解析失败，页面上显示的就是：

> Mermaid 渲染失败：Mermaid 返回的 SVG 无效

开启 `mermaidNativeLabels: true` 后，Mermaid 改用原生 SVG `<text>` 标签，输出始终是合法 XML，图表恢复正常。

```ts
themeMarkdown(md, { demoRoot, mermaidNativeLabels: true })
```

需要注意的取舍：

- 只含普通文字的图表两种模式都能渲染，不受影响。
- 开启后不允许 HTML 富文本标签（`<b>`、`<span style>` 等），富文本会退化成纯文本；需要富文本又需要换行时，请改用 Mermaid 的 `\n` 而不是 `<br/>`。
- 未开启时若检测到 `<br/>`，主题会在构建期打印一条 `[vitepress-theme-nova]` 警告，而不是让你等到浏览器里才看到失败。


`docs/.vitepress/theme/index.ts`：

```ts
export { default } from 'vitepress-theme-nova'
```

### 全宽页面

页面级在 frontmatter 写 `fullWidth: true`，站点级在 `themeConfig` 写 `fullWidth: true`（页面级 `false` 可单独关闭），或直接用 VitePress 自带的 `pageClass: nova-full`。完整说明见[全宽布局与响应式](docs/full-width.md)。

### 多实现 Tab 切换（`demo-tabs`）

需要把同一场景的多种实现（如原生 JS、Vue 3、React）收拢到同一个预览框里切换时，使用 `::: demo-tabs` 容器：

```markdown
::: demo-tabs sync="framework"
@tab 原生 JS (@kaiyangjs/canvas)
<demo vue="examples/dag-native.vue" title="原生 JS 实现" />

@tab Vue 3 (@kaiyangjs/vue)
<demo vue="examples/dag-vue.vue" title="Vue 3 实现" />
:::
```

- **一体化外框**：自动消除内部 `<demo>` 重复的外边框，顶部 Tab 栏与预览区无缝融合，全屏查看、在线编辑、展开与复制代码均跟随当前 Tab。
- **按需挂载**：仅渲染当前激活的 Tab，避免页面同时初始化多个重型画布或组件实例。
- **可选全局同步**：设置 `sync="group"`（或简写 `::: demo-tabs group`）后，按 Tab 标题在当前页面及 `localStorage` 中同步选中状态；不需要联动时省略 `sync` 即可。

### 扩展在线调试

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

`extraFiles` 只注入被示例直接或间接引用的文件；`importMap` 支持对象或浏览器端函数，同名键覆盖内置条目；`enabled: false` 可隐藏编辑按钮。详见[组合已有主题](docs/guide/composition.md)。

示例路径**相对 demoRoot**，一个标签独占一个 HTML 块：

```html
<demo vue="Counter.vue" vueFiles="['Counter.vue', 'helpers.ts']" />
```

第一版使用严格 Vue-only 字面量语法，不支持 `:vueFiles` 表达式、其他框架、路径越界和任意外部 Playground。`demoRoot` 应只包含允许公开给文档读者的源码。

详见 [快速开始](docs/guide/getting-started.md)、[组合已有主题](docs/guide/composition.md)、[导航标签](docs/guide/tags.md)。

## 发布

发布由 [`.github/workflows/publish.yml`](.github/workflows/publish.yml) 完成，使用 npm 的 **trusted publishing（OIDC）**，仓库里不保存任何 npm token。

1. 修改 `packages/theme/package.json` 的 `version`
2. 提交并推送同名 tag：

   ```sh
   git commit -am "chore(release): 0.1.4"
   git tag -a v0.1.4 -m "vitepress-theme-nova v0.1.4"
   git push origin main --tags
   ```

3. 工作流校验 tag 与 `packages/theme/package.json` 版本一致，跑完 `npm run check` 后发布，并附带 provenance 证明。

npm 侧需预先在包设置页登记 trusted publisher：仓库 `Sinosaurus/vitepress-theme-nova`、workflow 文件名 `publish.yml`。也可以手动触发工作流并勾选 `dry_run`，只验证构建不发布。

## 验证与限制

既有 0.1.0 的类型检查、单元测试、生产构建、tgz 独立消费者构建、现代 Chromium 核心 E2E 与 Vue/TS HMR 已通过。0.1.1 收敛改动的验证单独记录，不沿用旧提交的通过结论。见 [VALIDATION.md](VALIDATION.md) 和 [最新 CI](https://github.com/Sinosaurus/vitepress-theme-nova/actions)，不把生产构建等同于交互通过。完整依赖锁定在 `package-lock.json`。

- 上游弹窗使用原生 `<dialog>`，**Chrome 90 不支持**；未承诺兼容老浏览器。
- **真实 ARM 性能、物理断网、完全离线安装**需分别验收。冷浏览器阻断外网测试已通过。
- Demo 插件在客户端用 Shiki 高亮，体积尚未优化；无需 CDN，但不是极小首屏方案。
- 在线文档与示例已通过 GitHub Pages 自动部署：[https://sinosaurus.github.io/vitepress-theme-nova/](https://sinosaurus.github.io/vitepress-theme-nova/)。
- npm 包已发布为 [`vitepress-theme-nova`](https://www.npmjs.com/package/vitepress-theme-nova)，发布走 npm 的暂存审批流程，新版本需维护者用 2FA 批准后才对公众可见。
