---
navTags:
  - text: Mermaid
    tone: brand
---
# 图表，值得看清每个细节

直接复用 `vitepress-plugin-mermaid-image-preview@0.1.2`。点击图表即可进入预览，支持工具栏缩放、滚轮、拖动、键盘操作与主题同步。

## 流程图

```mermaid
flowchart LR
  A[Markdown 文档] --> B{内容类型}
  B --> C[Vue 组件]
  B --> D[Mermaid 图表]
  B --> E[本地图片]
  C --> F[组件演示与源码]
  D --> G[缩放与平移预览]
  E --> G
  F --> H[统一主题体验]
  G --> H
```

## 时序图

```mermaid
sequenceDiagram
  participant R as 读者
  participant D as 文档页面
  participant M as Mermaid
  participant P as 预览弹窗
  R->>D: 打开图表页
  D->>M: 按需加载并渲染
  M-->>D: SVG 图像
  R->>P: 点击图表
  P-->>R: 放大、平移与适应窗口
  R->>P: 按 Esc
  P-->>D: 关闭并还原焦点
```

## 普通图片 · 显式加入预览

普通图片不会默认接管组件内的图片。加上 `data-preview` 即可加入共享预览弹窗。

<img src="/architecture.svg" alt="主题的 Node 与 Client 分层示意图" data-preview width="900" height="360" />

```html
<img src="/architecture.svg" alt="主题结构" data-preview />
```

## 操作提示

- 点击或聚焦后 Enter：打开预览。
- `+` / `-`：缩放；方向键：平移；`0`：适应窗口。
- `Esc`、关闭按钮或遮罩：关闭预览。
- 切换页面时自动关闭；关闭后焦点回到原图。

::: warning 浏览器要求
上游弹窗使用原生 `<dialog>`。Chrome 90 不支持该 API，本版本不声称支持 Chrome 90。请使用支持原生 dialog 与 Pointer Events 的现代浏览器，详见[验证边界](/guide/validation)。
:::
