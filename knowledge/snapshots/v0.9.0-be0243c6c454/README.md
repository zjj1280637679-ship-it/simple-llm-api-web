# v0.9.0-be0243c6c454 · iOS Safari 视口几何、顶底渐隐遮罩与零噪音底栏修复

知识版本 **1.8.8**。本快照源提交 [be0243c6c454](https://github.com/zjj1280637679-ship-it/simple-llm-api-web/commit/be0243c6c45432a223796bf5845a659d75173fb5)，基于 [v0.9.0-5a0d7da300f5](../v0.9.0-5a0d7da300f5/README.md) 增量继承（`baseGraph`），并延续上一快照 [v0.9.0-11818bfe7e2a](../v0.9.0-11818bfe7e2a/README.md)。

## 变更范围

- **iOS 26 Safari 键盘与悬浮地址栏视口对齐**（`index.html`, `src/canvas-geometry.js`, `src/styles.css`）：
  1. 移除 `index.html` 中与 iOS Safari `visualViewport` 双重扣减冲突的 `interactive-widget=resizes-content`，消除软键盘弹出时输入舱上方 `205px` 空白断层。
  2. 在 `createCanvasGeometry` 中测量 `--visual-offset-top` 与 `.keyboard-open` 状态，防止软键盘压缩可视高度时误将顶部导航与底部输入舱降级为文档流（`navigation-in-flow` / `composer-in-flow`），并保证顶部胶囊紧贴可视视口上沿。
  3. 统一 `html, body` 画布底色为 `var(--panel)`（深色模式 `#161816`）并关闭纵向橡皮筋越界露底（`overscroll-behavior-y: none`），消除顶部状态栏与底部 Liquid Glass 地址栏周边的浅灰接缝。
- **顶底大气渐隐遮罩与零噪音底栏**（`src/styles.css`, `src/workbench.js`）：
  1. 为 `.shell:not(.navigation-in-flow)::before` 与 `.shell:not(.composer-in-flow)::after` 增加不拦截手势（`pointer-events: none`）的全宽渐隐遮罩层，避免滚动长文在状态栏时间、顶部标签栏及底部胶囊背后发生文字穿模。
  2. 当 `d.lastMetrics` 为空时隐藏 `.compose-metrics` 占位行（消除无意义的 `词元 ... 命中 ...` 省略号），将本机恢复提示收拢为紧凑胶囊并在首次输入草稿或打开软键盘时自动收起。

本快照覆盖 313 个项目文件、492 节点、1437 条关系，包含回归测试 `tests/p0-side-arc.test.js`。
