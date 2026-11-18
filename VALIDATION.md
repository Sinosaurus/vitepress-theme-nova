# 验证记录

## 0.1.1 消费者适配收敛（2026-11-18）

- 新增显式 `mermaidNativeLabels` Markdown 选项，默认不改变原有图表；启用后在源码末尾追加固定标签指令，保留 YAML frontmatter，覆盖图表 htmlLabels 配置且不降低 strict 安全级别。原生 SVG 标签可能改变排版，未修补或公开发布上游插件。
- 支持标准 extends-only 主题的继承 Layout，保留原 hooks/slots；缺失 Layout 和循环继承明确报错。只对有 Nova 标签的默认导航调整长标题布局，不更改消费者站点名称。
- 本地 `npm ci`、`npm run check` 通过，41 项单元测试及生产构建通过；真实 `0.1.1.tgz` 已打包。独立 Mermaid 11.17.2 解析探针 7 例确认尾部指令优先级、其他配置保留及 strict 不变。
- 实现提交 `c3786f0f04b32d4de71770127ef784b01c683136` 的 [主题 CI](https://github.com/Sinosaurus/vitepress-theme-nova/actions/runs/44330830802) 通过：当时 40 项单元测试、6 组生产 Chromium 测试、1 组 Vue/TS HMR。包含 YAML frontmatter 与已有 init 的原生标签回归、sequence 图和窄屏弹窗。随后只补“省略选项”单测与验证文档，当前为 41 项单测；以 PR 最新提交的 CI 另行确认最终状态，不把旧提交 CI 直接归给新提交。
- microservices 消费者安装本次打包产物，SHA-1 `6832d0dd3634514a63168444d0e511350c1504ee`，原 18 篇加 1 篇隔离演示构建成功；提交 `28884f8133e5ba3a515df3a8a9a1b8b4f935e6db` 的 [消费者 CI](https://github.com/Sinosaurus/microservices/actions/runs/44331278411) 6 组生产 Chromium 测试通过。已去掉消费者专用 hook 和缩短站点标题配置，使用本包选项；原 8 图、组件源码/复制/深色、主题 hook 执行一次、1440/960/390px 标签、窄屏弹窗及关闭焦点通过。390px 页面水合后的 5 次宽度采样均为 390，不代表首屏全过程性能或真机测量。
- 上述消费者来源为 `microservices main 353116d7` 的隔离副本；原 docs 全部 28 个文件 SHA 未改。新包在独立 npm 锁下测试，不等于原 pnpm 全仓、后端或业务验收。
- 本地 Chromium 仍在 browser launch 前受宿主 socket 权限限制；真实浏览器结果来自以上 Actions。消费者 dev/HMR 另有独立 CI 回归，结果需核对对应运行，不能由生产浏览器通过推断。
- 这是私有分支候选交付，不是 main 合并、npm 发布或网站部署，不据此宣布 ARM、Chrome 90 或完整离线验收。下面保留 0.1.0 历史证据。

日期：2026-11-15。Linux x64、Node 24.22.1、npm 11.9.0。

## Nova 命名迁移（2026-11-16）

- 主题包为 `vitepress-theme-nova`，根工程为 `vitepress-theme-nova-workspace`；导入、SSR 配置、文档、源码工厂 `createNovaTheme`、站点标题与 N 标识同步更新。GitHub owner、Mermaid 插件及其 Iris API/CSS 保留原值。
- 干净安装、`npm run check`（类型检查、27 项单元测试、生产构建）通过；第三方依赖版本未变。
- `npm pack --workspace vitepress-theme-nova` 生成 `vitepress-theme-nova-0.1.0.tgz`。独立目录实际安装该 tgz，使用 `createNovaTheme` 命名导出和 `/node` 入口，完整文档生产构建通过，不依赖 workspace 软链接。
- 浏览器回归新增首页 `Nova` 标题和导航名称断言。本地 Chromium 仍在启动时遇到 `socket() failed: Operation not permitted`，不是页面测试失败；本轮浏览器结果以[当前提交 Actions](https://github.com/Sinosaurus/vitepress-theme-nova/actions)为准。
- 首轮远端安装、类型检查、27 项单元测试和构建通过；`ubuntu-latest` 升至 26.04 后，Playwright 1.58.2 在浏览器安装阶段拒绝该系统，E2E/HMR 被跳过。工作流现固定 `ubuntu-24.04`，保留原依赖版本和全部检查。
- 保持私有，不发布 npm、不部署网站；下列 ARM、老浏览器与离线限制不因改名而改变。

## 已完成

- 类型检查：`npm run typecheck` 通过。
- 单元测试：27 项通过，覆盖原有 fence 保留、Vue 多文件源码、路径越界与符号链接、绑定/表达式拒绝、HMR 依赖登记和 Vite SSR 合并。
- VitePress 2.0.0-alpha.19 生产构建通过，包括组件、多文件源码、Mermaid、标签指南与使用文档。
- `npm pack --workspace vitepress-theme-nova` 打包通过；独立消费者使用真实 `.tgz` 安装后生产构建通过，不依赖 workspace 软链接。Node 入口预编译 JS，浏览器入口由 Vite 转译。
- VitePress preview HTTP 服务可启动。dev 使用 `127.0.0.1` 可启动；此宿主 `0.0.0.0` 模式遇 `uv_interface_addresses` 权限限制。

## 真实浏览器 CI 已通过

提交 `640ac7165aa8854bf565a34d69077396797f67e0` 的 [GitHub Actions](https://github.com/Sinosaurus/vitepress-theme-nova/actions/runs/43661288452) 全部通过。现代 Chromium 实际验证 4 项流程：

- 标签随路由更新、前进/后退、390px 窄屏无横向溢出。
- 计数器、重置、多文件源码、实际读取剪贴板核对复制、深色模式和代码收起。
- Mermaid 与预览图片正尺寸、缩放、Esc/按钮/背景关闭、焦点还原、路由关闭与滚动锁清理。
- 全新浏览器上下文阻断非同源网络后，组件、源码高亮、Mermaid 与预览可使用，未发现外联请求。此项不是完全离线安装，也不是物理断网。

提交 `229dc20b43d4f2397fd9c4875a1d88c48b9bbc09` 的 [第二轮 Actions](https://github.com/Sinosaurus/vitepress-theme-nova/actions/runs/43661533063) 也全部通过：5 项生产浏览器用例（包含浅色、深色、弹窗与窄屏截图流程）及 1 项独立 HMR。HMR 实际修改 Vue 模板和 TS 辅助函数，在不手动刷新页面的情况下核对组件行为和源码面板同步。

## 环境阻塞 / 尚未验收

- 本地真实 Chromium 在打开页面前失败：`socket() failed: Operation not permitted`。因此本地 Playwright 在 browser launch 阶段被阻塞。随后已改用 GitHub Actions 的现代 Chromium，通过上述真实浏览器用例；两种环境的结果分别保留。
- 已提供 `npm run test:e2e` 与独立 `npm run test:hmr`。HMR 已通过依赖登记单元测试及第二轮 Actions 的真实 Vue/TS 修改回归。
- 完全离线安装未测试；示例资源均在本地且禁用外部 Playground，但静态检查不等于冷缓存断网验证。
- 无真实 ARM 或 Chrome 90 环境。**Chrome 90 不受支持**：上游插件要求原生 `<dialog>`，其他现代产物/API 也未做老版本适配。
- Demo 插件仍在客户端调用 Shiki；存在大于 500 kB 的语言或图表 chunk，构建会给出体积警告。本版不宣称 ARM 性能优化完成。

## 产物体积

本次合成站完整生成 JS 为 417 个文件、13,771,199 原始字节、各文件 gzip 求和 2,952,264 字节。包含 lean 与懒加载文件，不是首屏下载量，也不代表 ARM 性能。

## CI

GitHub Actions 工作流运行安装、完整检查、现代 Chromium E2E 与独立开发模式 HMR，并保留截图与失败轨迹。确切 CI 状态以当前提交的 Actions 结果为准，未运行的工作流不计通过。工作流不部署网站。

## 依赖安全检查

直接 Markdown 依赖已固定到修复版本 `markdown-it@14.3.3`。`npm audit` 剩余 3 项 low 均来自 Mermaid → KaTeX 依赖链（[GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7)）；当前锁定 Mermaid 范围无自动修复，未强行覆盖为可能不兼容的 KaTeX 次版本。项目只构建可信 Markdown/Vue 源码。

## 可复现命令

```sh
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm run test:hmr
npm pack --workspace vitepress-theme-nova
```
