---
navTags:
  - text: Diagrams
    tone: brand
---
# 画图工具怎么选

文档里的图表有两条路：**代码画图**（Mermaid、D2）和**可视化画图工具**（draw.io、Excalidraw）。Mermaid 适合快速、简单的流程图，但布局与精细排版有限；复杂架构图建议用可视化工具画好后导出 SVG 嵌入。

## 对比

| 工具 | 类型 | 授权 | 适合场景 | 在 VitePress 中的用法 |
| --- | --- | --- | --- | --- |
| **draw.io / diagrams.net** | 可视化拖拽编辑器 | 编辑器源码 Apache-2.0 | 架构图、分层图、精确排版 | 导出 `.drawio.svg`，用 `<img data-preview>` 嵌入；XML 内嵌在 SVG 中，可再次编辑 |
| **Excalidraw** | 手绘风白板 | MIT | 草图、流程示意、演示风 | 导出 SVG/PNG（可嵌场景数据）；也提供 React 组件，但对 Vue 主题偏重 |
| **D2** | 文本即图 | MPL-2.0 | 喜欢写代码但需要比 Mermaid 更好的布局 | `vitepress-plugin-d2`（需要构建机安装 D2 CLI），或用 CLI 预渲染 SVG 提交 |
| **PlantUML** | 文本即图，UML 强 | GPL 等（多许可） | 时序图、类图、组件图 | 需要 Java 或 Kroki |
| **tldraw** | 白板 SDK | tldraw license（SDK 4.0 起分许可，免费版带水印） | 互动画布 | 不建议放入开源主题：授权复杂且是 React 运行时 |
| **Mermaid** | 文本即图 | MIT | 简单流程图、时序图 | 主题已内置，带缩放、平移与预览 |

## 首选：draw.io

- 节点位置、连线走向、分组、样式都能手动调整，正好补 Mermaid 的短板。
- 导出 SVG 时可以把完整 XML 嵌进 `content` 属性，之后拖回 draw.io 或 VS Code 的 draw.io 扩展继续编辑；SVG 是矢量图，缩放不糊。
- 导出时可选择 Light / Dark / **Automatic**，让图跟随读者系统主题。
- 零运行时依赖：文档里就是一张图片，不增加包体积、不涉及 SSR。
- 支持导入 Mermaid 源码转为可编辑的图，便于从现有 Mermaid 图迁移。

### 在 Nova 中的用法

把文件放在 `docs/public/diagrams/` 下：

```html
<img src="/diagrams/architecture.drawio.svg"
     alt="系统架构"
     data-preview />
```

主题已经支持：带 `data-preview` 的图片会进入共享预览弹窗，可缩放、拖动、全屏；配合全宽页面（`fullWidth: true`）还能铺满侧栏右侧区域。

## 备选

**Excalidraw**：手绘风格，MIT。导出 SVG/PNG 时可以嵌入场景数据（`exportEmbedScene`），再次拖回 Excalidraw 编辑。互动嵌入需要 React，放在 Vue 的 VitePress 里不太顺，静态 SVG 嵌入足够。

**D2**：继续写「代码即图」但想要更好的布局时选它，布局（DAGRE / ELK）和主题比 Mermaid 丰富。`vitepress-plugin-d2` 可以把 ` ```d2 ` 代码块渲染成 SVG，但要求构建机器上安装 `d2` CLI；也可以本地用 CLI 生成 SVG 提交仓库，文档侧零依赖。

**PlantUML**：UML 场景成熟，但依赖 Java 或远程 Kroki 服务。如果同时需要多种文本图，可以用基于 Kroki 的 `vitepress-plugin-diagrams`，它支持 Mermaid、PlantUML、GraphViz、D2、Excalidraw 等，生成的 SVG 会本地缓存。

**vitepress-plugin-diagrams**：统一插件方案，代价是构建时依赖 Kroki 服务（官方 `kroki.io` 或自建 Docker），私密文档与离线 CI 需要额外部署。

## 建议组合

- 架构图、整体分层图、需要精细排版 → **draw.io**，存 `.drawio.svg`，`<img data-preview>` 嵌入
- 草图、演示风 → **Excalidraw**，导出 SVG
- 小流程图、GitHub 上也要直接显示 → 继续 **Mermaid**
- 坚持代码即图、愿意装 CLI → **D2**
- 不建议为文档接入 tldraw（授权与 React 运行时都不划算）
