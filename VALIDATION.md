# 验证记录

日期：2026-11-15。Linux x64、Node 24.22.1、npm 11.9.0。

## 已完成

- 类型检查：`npm run typecheck` 通过。
- 单元测试：27 项通过，覆盖原有 fence 保留、Vue 多文件源码、路径越界与符号链接、绑定/表达式拒绝、HMR 依赖登记和 Vite SSR 合并。
- VitePress 2.0.0-alpha.19 生产构建通过，包括组件、多文件源码、Mermaid、标签指南与使用文档。
- `npm pack --workspace @sinosaurus/vitepress-theme` 打包通过；独立消费者使用真实 `.tgz` 安装后生产构建通过，不依赖 workspace 软链接。Node 入口预编译 JS，浏览器入口由 Vite 转译。
- VitePress preview HTTP 服务可启动。dev 使用 `127.0.0.1` 可启动；此宿主 `0.0.0.0` 模式遇 `uv_interface_addresses` 权限限制。

## 环境阻塞 / 尚未验收

- 本地真实 Chromium 在打开页面前失败：`socket() failed: Operation not permitted`。因此 Playwright 的 4 条生产浏览器用例均在 browser launch 阶段被阻塞，**不计为 UI 通过**。截图、弹窗正尺寸、复制、主题切换、路由清理、窄屏和外网阻断测试等待可运行的浏览器环境。
- 已提供 `npm run test:e2e` 与独立 `npm run test:hmr`。HMR 已实现并通过依赖登记单元测试，但 Vue/TS 修改后的真实浏览器行为和源码面板同步未验收。
- 完全离线安装未测试；示例资源均在本地且禁用外部 Playground，但静态检查不等于冷缓存断网验证。
- 无真实 ARM 或 Chrome 90 环境。**Chrome 90 不受支持**：上游插件要求原生 `<dialog>`，其他现代产物/API 也未做老版本适配。
- Demo 插件仍在客户端调用 Shiki；存在大于 500 kB 的语言或图表 chunk，构建会给出体积警告。本版不宣称 ARM 性能优化完成。

## CI

GitHub Actions 工作流运行安装、完整检查与现代 Chromium E2E。确切 CI 状态以当前提交的 Actions 结果为准，未运行的工作流不计通过。工作流不部署网站。

## 可复现命令

```sh
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm run test:hmr
npm pack --workspace @sinosaurus/vitepress-theme
```
