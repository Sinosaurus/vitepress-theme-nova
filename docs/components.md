---
navTags:
  - text: Demo
    tone: brand
  - text: Vue 3
    tone: neutral
---
# 组件与源码，放在一起

运行真实 Vue 组件，展开源码看清实现。演示面板由主题集成的 `vitepress-demo-plugin` 提供，不另造一套组件展示器。

## 交互组件 · 多文件源码

试着增加计数、重置，再打开源码面板。切换到 `helpers.ts` 可以看到计数逻辑；复制按钮复制当前选中的文件。

<demo vue="Counter.vue" vueFiles="['Counter.vue', 'helpers.ts']" />

## 浏览器专属能力

浏览器 API 在 `onMounted` 中访问，服务端构建时不读取 `window`。缩放窗口可观察数值变化。

<demo vue="BrowserOnly.vue" />

## Markdown 写法

```html
<demo vue="Counter.vue"
  vueFiles="['Counter.vue', 'helpers.ts']" />
```

路径相对于配置的 `demoRoot`，所有示例与展示的源码必须位于配置的 `demoRoot` 中。不要把密钥、环境变量或业务私密数据放进示例目录。

::: tip 一个页面也能同时放图表
组件预览与 Mermaid 使用同一主题，下面是一个普通 Mermaid 代码块。
:::

```mermaid
flowchart LR
  A[编写组件] --> B[运行预览]
  B --> C[阅读源码]
  C --> D[复制与复用]
```
