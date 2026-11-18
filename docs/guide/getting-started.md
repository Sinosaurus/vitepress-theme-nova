# 快速开始

这是一个可运行的主题仓库，同时包含可复用的 `vitepress-theme-nova` 本地包。主题继承 VitePress 默认主题，不替换你已有的内容体系。

## 运行这个仓库

需要 Node.js 22.12+（建议使用本项目验证的 Node 24）与 npm。

```sh
npm ci
npm run dev
```

生产构建与预览：

```sh
npm run check
npm run preview
```

`npm run check` 运行类型检查、单元测试和生产构建。真实浏览器回归另用 `npm run test:e2e`，需要先安装 Playwright Chromium。

## 集成到另一套 VitePress 文档

该包未发布到 npm。先在本仓库运行：

```sh
npm pack --workspace vitepress-theme-nova
```

把生成的 `.tgz` 拷入消费者工程并安装，同时安装精确的 VitePress 与 Vue 版本：

```sh
npm install -D ./vitepress-theme-nova-0.1.1.tgz vitepress@2.0.0-alpha.19 vue@3.5.43
```

### 1. 配置构建扩展

```ts
// docs/.vitepress/config.mts
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { themeMarkdown, themeViteConfig } from 'vitepress-theme-nova/node'

const demoRoot = fileURLToPath(new URL('../examples', import.meta.url))

export default defineConfig({
  vite: themeViteConfig(),
  markdown: {
    config(md) {
      themeMarkdown(md, { demoRoot })
    },
  },
  themeConfig: {
    navTags: [{ text: 'v1.0', tone: 'brand' }],
  },
})
```

`demoRoot` 目录必须已经存在，里面只放允许展示给读者的示例和源码。Node 入口只放在配置文件，不导入浏览器组件。

### 2. 配置客户端主题

```ts
// docs/.vitepress/theme/index.ts
export { default } from 'vitepress-theme-nova'
```

主题会加载样式、注册 Mermaid 并挂载一次共用预览弹窗。Demo 插件由 Markdown 自动注入组件，不要再手动重复注册。

### 3. 写一个示例

把 `Counter.vue` 和它导入的 `helpers.ts` 一起放到 `demoRoot`，在 Markdown 中写：

```html
<demo vue="Counter.vue" vueFiles="['Counter.vue', 'helpers.ts']" />
```

每个 `<demo />` 独占一个 HTML 块，前后留空行。这里使用**相对 demoRoot** 的路径，与插件原始默认的相对 Markdown 路径不同。

## 支持的演示语法

第一版有意限制为 Vue：允许 `vue`、`vueFiles`、`title`、`description` 四个属性，值使用字面量双引号。不支持 `:vueFiles` 表达式、对象映射、React/HTML 演示及在线 Playground。

- `vue` 必须指向 `.vue` 文件。
- `vueFiles` 是单引号路径组成的数组，支持 `.vue`、`.ts`、`.js`、`.css`、`.json`。
- 路径仅使用英文字母、数字、`_`、`-`、`.`、`/`；拒绝 `..`、绝对路径、符号链接越界和缺失文件。
- `title` / `description` 是简单文本，不允许 `&`、单引号和 `=`。
- 所有文件都限制在 demoRoot 内。该防护不沙箱化任意 Vue 或 Markdown 脚本，只应构建可信的项目源码。


## 含 HTML 换行的 Mermaid 图

预览插件 0.1.2 要求有效 XML，而 Mermaid 11.17.2 的 HTML 标签序列化可能生成 `<br>`，导致图像无效。可在主题 Markdown 配置中显式启用：

```ts
themeMarkdown(md, { demoRoot, mermaidNativeLabels: true })
```

此选项默认关闭，不改变既有图表。启用后在 Mermaid 源码末尾追加固定标签配置，保留首部 YAML frontmatter，并覆盖图表自身的 `htmlLabels` / `flowchart.htmlLabels` 设定；strict 安全级别不变。节点文本与换行版式可能变化，需要复核实际图表。无需再编写消费者专用 Markdown hook，也不要重复安装旧 Mermaid fence。

`vueFiles` 是完整源码文件列表，如需同时展示主组件与辅助文件，写 `vueFiles="['Counter.vue', 'helpers.ts']"`，不是只填写额外文件。
