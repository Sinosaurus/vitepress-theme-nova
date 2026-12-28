---
navTags:
  - text: Demo
    tone: brand
  - text: Vue 3
    tone: neutral
---
# 组件与源码，放在一起

运行真实 Vue 组件，展开源码看清实现。演示面板由主题集成的 `vitepress-demo-plugin` 提供，不另造一套组件展示器。

每个示例右上角有两个按钮：**全屏**进入原生全屏查看，**编辑源码**打开占满视口的在线编辑器（基于 `@vue/repl`），修改 Vue 源码后右侧实时预览。编辑器和全屏预览共享全屏状态，在编辑器右上角可直接切换全屏；编辑器按需加载，不打开时不增加首屏体积。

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

## 共享辅助文件

示例可以引用未列入 `vueFiles` 的公共工具文件。在线调试时，主题会按 `demoEditor.extraFiles` 把被引用的文件注入预览虚拟文件系统，并补全相对导入的扩展名。

<demo vue="SharedHelper.vue" title="共享辅助文件" />

这里的 `_shared-helper.ts` 没有写在 `vueFiles` 中，而是由 `docs/.vitepress/theme/index.ts` 的 `demoEditor.extraFiles` 提供。

## 多实现 Tab 切换

同一个场景有多种实现时，可以用 `::: demo-tabs` 把每个实现放进一个 Tab，页面只会渲染当前选中的示例。下面用「组合式 API」和「选项式 API」实现同一个计数器：

::: demo-tabs
@tab 组合式 API
<demo vue="TabsComposition.vue" title="组合式 API 实现" />

@tab 选项式 API
<demo vue="TabsOptions.vue" title="选项式 API 实现" />
:::

每个 Tab 内仍然可以使用全屏、编辑源码和复制等完整能力。当页面上有多个 `demo-tabs` 实例需要联动时，可以为它们设置相同的 `sync` 分组：

```markdown
::: demo-tabs sync="counter"
@tab 组合式 API
<demo vue="TabsComposition.vue" />

@tab 选项式 API
<demo vue="TabsOptions.vue" />
:::
```
