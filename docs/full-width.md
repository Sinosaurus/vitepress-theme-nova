---
navTags:
  - text: Layout
    tone: brand
fullWidth: true
---
# 让示例铺满整行

本页开启了全宽模式。正文不再受 VitePress 默认的 688px 正文宽度与 1440px 布局宽度限制，侧栏右侧的区域都会留给正文和示例。

## 先看效果

<demo vue="WidthProbe.vue" />

拖动窗口宽度，上面的数字会随容器实时变化。窄屏下内边距会自动收紧，示例预览区可以横向滚动。

## 怎么开启

**页面级**（frontmatter）：

```yaml
---
fullWidth: true
---
```

**站点级**（`.vitepress/config.mts` 的 `themeConfig`）：

```ts
themeConfig: {
  fullWidth: true,
}
```

**单页覆盖**：页面里写 `fullWidth: false` 可以关掉站点级的全宽设置。

也可以直接使用 VitePress 自带的 `pageClass: nova-full`，效果相同。

## 行为说明

- 全宽模式保留右侧「本页目录」；屏幕宽度低于 1280px 时按 VitePress 默认行为收起。
- 导航栏、内容区一起解除 1440px 的居中留白，侧栏本身宽度不变。
- 小屏（≤ 640px）下正文左右内边距收紧到 14px，demo 预览内边距收紧并允许横向滚动，避免宽图溢出。
- 该设置只影响排版，不改变 VitePress 的其他能力。
