# v0.9.0-18814e749f3c · P0/P1 流式容错、输入防呆、rAF 绘制与移动端视觉收口

知识版本 **1.8.6**。本快照源提交 [18814e749f3c](https://github.com/zjj1280637679-ship-it/simple-llm-api-web/commit/18814e749f3cca9523e2a235713603f37553a567)，基于 [v0.9.0-5a0d7da300f5](../v0.9.0-5a0d7da300f5/README.md) 增量继承（`baseGraph`）。

## 变更范围

- **A1 流式 SSE 容错与 JSON 回退**：`src/stream.js` 忽略 OpenAI 兼容网关的 `data: null` 保活帧与空帧；连接设置卡新增 `responseMode`（`stream` / `json`）切换并在 `src/persistence.js` 白名单持久化。
- **A2 Safari CJK IME 与触屏回车保护**：`src/workbench.js` 与 `src/video-workspace.js` 同时拦截 `e.isComposing`、`e.keyCode === 229` 与 `(pointer: coarse)` 物理/软键盘回车误触。
- **A3 rAF 流式合并与后台唤醒刷写**：`src/stream-painter.js` 将高频 token 增量合并至单帧 DOM 写入，后台标签页暂停 DOM 重排并在 `visibilitychange` 时即时 `flush()`。
- **移动端安全区、触控热区与零遮挡存储横幅**：`index.html` 声明 `viewport-fit=cover, interactive-widget=resizes-content`；`#local-save-notice` 停靠在 `.composer-area` 指标栏下方由 `ResizeObserver` 统一计入避让高度，消除窄屏遮挡；触控按钮统一 `44×44px` 且辅助文字对比度提升至 `#555e55`。

本快照覆盖 313 个项目文件、492 节点、1436 条关系，新增回归测试 `tests/p0-side-arc.test.js`。
