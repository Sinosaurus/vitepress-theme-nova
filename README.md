# Nova VitePress Theme

可组合的 VitePress 2 主题：**Mermaid / 图片预览、Vue 组件展示与多文件源码、左上角导航标签**。

主题包名为 `vitepress-theme-nova`，主题工厂为 `createNovaTheme`。根工程 `vitepress-theme-nova-workspace` 仅管理开发与文档，不发布；GitHub 仓库位于 [Sinosaurus/vitepress-theme-nova](https://github.com/Sinosaurus/vitepress-theme-nova)。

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
- 可选 `mermaidNativeLabels: true`：把 HTML 换行图的原生 SVG 标签适配收敛到主题，默认关闭，strict 不变；见快速开始。
- Node/Client 分离入口、主题 hook/slot 组合、示例路径白名单、VitePress 原生 Markdown HMR 依赖登记。

默认普通图片仅对 `.vp-doc img[data-preview]` 开启预览，避免接管组件里的业务图片。

## 目录

```text
packages/theme/               可复用主题包（未发布 npm）
  src/node/                   Markdown 接入、源码路径校验
  src/client/                 主题组合、Mermaid 注册
  src/components/NavTags.vue   左上角标签
  src/styles/                 主题样式
 docs/                        使用指南与真实组件示例
 tests/                       单元与浏览器回归
 .github/workflows/ci.yml      检查与构建，不部署
```

## 消费者接入

```sh
npm pack --workspace vitepress-theme-nova
# 在另一工程安装生成的 tgz
npm install -D ./vitepress-theme-nova-0.1.1.tgz vitepress@2.0.0-alpha.19 vue@3.5.43
```

`docs/.vitepress/config.mts`：

```ts
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { themeMarkdown, themeViteConfig } from 'vitepress-theme-nova/node'

export default defineConfig({
  vite: themeViteConfig(),
  markdown: {
    config(md) {
      themeMarkdown(md, { demoRoot: fileURLToPath(new URL('../examples', import.meta.url)) })
    },
  },
  themeConfig: { navTags: ['v0.1', '组件库'] },
})
```

`docs/.vitepress/theme/index.ts`：

```ts
export { default } from 'vitepress-theme-nova'
```

示例路径**相对 demoRoot**，一个标签独占一个 HTML 块：

```html
<demo vue="Counter.vue" vueFiles="['Counter.vue', 'helpers.ts']" />
```

第一版使用严格 Vue-only 字面量语法，不支持 `:vueFiles` 表达式、其他框架、路径越界和任意外部 Playground。`demoRoot` 应只包含允许公开给文档读者的源码。

详见 [快速开始](docs/guide/getting-started.md)、[组合已有主题](docs/guide/composition.md)、[导航标签](docs/guide/tags.md)。

## 验证与限制

既有 0.1.0 的类型检查、单元测试、生产构建、tgz 独立消费者构建、现代 Chromium 核心 E2E 与 Vue/TS HMR 已通过。0.1.1 收敛改动的验证单独记录，不沿用旧提交的通过结论。见 [VALIDATION.md](VALIDATION.md) 和 [最新 CI](https://github.com/Sinosaurus/vitepress-theme-nova/actions)，不把生产构建等同于交互通过。完整依赖锁定在 `package-lock.json`。

- 上游弹窗使用原生 `<dialog>`，**Chrome 90 不支持**；未承诺兼容老浏览器。
- **真实 ARM 性能、物理断网、完全离线安装**需分别验收。冷浏览器阻断外网测试已通过。
- Demo 插件在客户端用 Shiki 高亮，体积尚未优化；无需 CDN，但不是极小首屏方案。
- 仓库未自动部署网站，未发布 npm 包。私有仓库不隐式公开。
