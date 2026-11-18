---
navTags: [SVG, 原生标签]
---
# 原生 SVG 标签回归

此页通过主题的显式 `mermaidNativeLabels: true` 选项测试，默认使用方式不改变现有图表配置。原生标签会改变排版，不等于保留 HTML 标签的渲染。

```mermaid title="HTML 换行"
flowchart LR
  A["第一行<br/>第二行"] --> B["Unicode 中文节点"]
```

```mermaid
---
title: 保留 YAML 标题
config:
  theme: forest
  htmlLabels: true
  flowchart:
    htmlLabels: true
---
%%{init: {"htmlLabels": true, "flowchart": {"htmlLabels": true}}}%%
flowchart TD
  A["前置配置<br/>仍用 SVG 标签"] --> B[完成]
```

```mermaid
sequenceDiagram
  participant A as 客户端
  participant B as 服务端
  A->>B: 保留其他图表类型
  B-->>A: 成功
```
