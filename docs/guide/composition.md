# 接入与扩展

## 组合原有主题

`createNovaTheme` 使用 VitePress 的主题继承，保留 base 主题 hooks，并转发 Layout slots。自定义 Layout 需要渲染 `nav-bar-title-after` 插槽，标签才会显示。

base 可以直接提供 `Layout`，也可以通过 `extends` 链继承（例如 `{ extends: DefaultTheme, enhanceApp() {} }`）。Nova 采用距离 base 最近的 Layout，不展开或修改原主题对象，也不重复调用 hooks。缺少 Layout 或循环继承会明确报错。已有 Mermaid fence/组件注册仍需迁移到单一管线，继承支持不代表可以叠加两套 Mermaid 渲染器。

```ts
import MyTheme from './MyTheme'
import { createNovaTheme } from 'vitepress-theme-nova'

export default createNovaTheme({
  base: MyTheme,
  imageSelector: '.iris-mermaid img, .vp-doc img[data-preview]',
  // mermaid: { theme: 'forest' },
})
```

默认 Mermaid 配色随明暗主题变化。显式设置 `mermaid.theme` 后会固定该主题，这是上游插件的行为。

## 扩展在线调试

示例的在线编辑器默认只带 Vue 的运行时。如果示例引用了业务组件库或公共辅助文件，可以通过 `demoEditor` 扩展，不需要覆写主题组件：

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

- `importMap`：对象或函数，追加到 `@vue/repl` 的预览 importMap；同名键覆盖内置条目。函数在浏览器端调用，适合拼接同源静态资源地址。
- `extraFiles`：所有示例共享的源码文件。只注入被示例直接或间接引用的文件；示例自带的同名文件优先。
- `previewHeadHTML`：注入预览 iframe 的 `<head>`，用于带上主题 CSS 变量。
- `enabled: false`：隐藏「编辑源码」按钮（全屏仍可用）。

业务组件库可以把浏览器 ESM 产物提前构建到站点 `public/` 下（例如 `repl-libs/`），再用 `importMap` 映射包名，用 `extraFiles` 注入共享 helper。

## 保留既有 Vite 配置

不要用主题配置覆盖已有的 `vite` 对象，应合并：

```ts
import { mergeConfig } from 'vite'
import { themeViteConfig } from 'vitepress-theme-nova/node'

const vite = mergeConfig(existingViteConfig, themeViteConfig())
```

`themeViteConfig()` 把主题包与两个上游插件加入 `ssr.noExternal`，并预先优化 Mermaid 开发依赖，避免首次动态导入遇到优化器重载竞态。如果已有 `noExternal: true`，仍保持全量转译；不要再把这些插件加入 `ssr.external`。

在原有 Markdown 回调中调用 `themeMarkdown(md, { demoRoot })`。它保留非 Mermaid 的 fence 渲染器；同一个文档配置中只安装一套 Mermaid fence 插件。

## 开发时源码更新

主题把验证过的 Vue 文件及多文件源码登记到 VitePress 的 `env.includes`。VitePress 的 Markdown HMR 将监听这些源文件、清理页面缓存并重编译，避免组件逻辑更新但源码面板保持旧内容。

这依赖已锁定的 VitePress alpha.19 行为。升级 VitePress 后，应分别修改 Vue 模板和 TS 辅助函数，检查运行行为与源码展示是否都更新。

## 路径和部署

可使用 `DOCS_BASE=/your-repo/ npm run build` 生成子路径部署产物。部署前请核对本地图片路径与站点 base。仓库中的 CI 只测试、构建和保存失败报告，不会自动发布网站。

主题包已发布到 npm（`vitepress-theme-nova`），仓库没有默认启用 GitHub Pages；仓库地址与运行中网站地址是不同交付物。
