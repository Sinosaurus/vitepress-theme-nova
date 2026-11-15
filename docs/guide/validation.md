# 验证与兼容边界

本项目把构建、浏览器交互、离线和目标设备验证分开记录。构建成功不等于全部验收完成。

## 已锁定版本

- VitePress `2.0.0-alpha.19`
- Vue `3.5.43`
- Mermaid `11.17.2`
- `vitepress-plugin-mermaid-image-preview` `0.1.2`
- `vitepress-demo-plugin` `1.8.0`
- Node.js `24.22.1`、npm `11.9.0`（本地构建环境）

实际完整依赖以 `package-lock.json` 为准，安装用 `npm ci`。本仓库使用 npm，不提供未验证的 pnpm 锁文件。

## 验证记录

现代 Chromium 的标签、计数器、多文件源码与实际复制、Mermaid 弹窗正尺寸/关闭/焦点，阻断外网的冷浏览器测试，以及 Vue/TS HMR 同步已在 GitHub Actions 通过。最新检查结果与限制记录在根目录 `VALIDATION.md`。包括类型检查、单元测试、生产构建、打包消费者验证和浏览器回归状态。

## 真实浏览器回归

仓库提供 Playwright 用例，覆盖标签、计数器、多文件源码、Mermaid 正尺寸、弹窗关闭和窄屏等核心流程。浏览器运行依赖 Chromium 与宿主环境权限：

```sh
npx playwright install chromium
npm run test:e2e
```

开发环境 HMR 单独运行：

```sh
npm run test:hmr
```

不能运行的项目明确标为未验收，不用 mock 测试代替实际弹窗尺寸。

## 离线

- 示例图片和 Logo 都在本地，不调用图表渲染服务、不引用远程字体、不配置外部 Playground。
- Demo 源码高亮依然由上游插件在浏览器运行 Shiki，包含较多语言与主题 chunk；未做构建时高亮改造。
- 冷缓存无外网浏览、离线安装是两个独立项目。浏览器用例会拦截非同源请求，但只有实际运行通过才算验证。
- 本地静态站通过 HTTP 服务访问；不承诺双击 `file://` HTML 可用。断开网络后第一次安装仍需要预先准备依赖缓存或离线镜像。

## Chrome 90 与 ARM

**Chrome 90 不在当前支持范围内。** 上游预览依赖原生 `<dialog>`，VitePress/Vite 的现代产物及其他 CSS/API 也需要单独兼容测试。仅设置编译 target 不能证明浏览器兼容，不以模拟 user-agent 替代老版本运行。

**ARM 性能未验收。** 当前是 Linux x64 环境，没有真实 ARM 设备、真实 Chrome 90 或 CPU 采样；无首屏和交互耗时承诺。后续应在目标设备上测量冷启动、源码展开、图表渲染与弹窗操作，并报告样本数、中位数与 p95。

## 升级与回退

升级依赖时保留锁文件变更并运行完整检查；不要直接使用 `latest`。出现回归可回到上一个已验证 commit，执行 `npm ci` 后重建。Mermaid 插件保持独立 npm 依赖，本仓库没有复制或修改其实现。
