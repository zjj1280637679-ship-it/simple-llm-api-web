# v0.9.0-11818bfe7e2a · P0/P1 支线与 2026 四维设计精修（排版·字体·留白·运动）

知识版本 **1.8.7**。本快照源提交 [11818bfe7e2a](https://github.com/zjj1280637679-ship-it/simple-llm-api-web/commit/11818bfe7e2af616c4949be592af04e3bbc81389)，基于 [v0.9.0-5a0d7da300f5](../v0.9.0-5a0d7da300f5/README.md) 增量继承（`baseGraph`），并延续上一快照 [v0.9.0-18814e749f3c](../v0.9.0-18814e749f3c/README.md)。

## 变更范围

- **P0/P1 流式容错、输入防呆、rAF 绘制与零遮挡横幅**：SSE `data: null` 保活帧容错、`responseMode`（`stream` / `json`）切换、Safari `keyCode === 229` 与触屏回车保护、`requestAnimationFrame` 流式绘制合并与后台唤醒即时 `flush()`、移动端 `44×44px` 触控热区及内嵌零遮挡 `#local-save-notice`。
- **2026 四维设计精修（排版·字体·留白·运动）**：
  1. **排版**：严格对齐嵌套同心圆角公式 `R_outer = R_inner + padding`（`.tabs` `14px = 10px + 4px`，`.compose` `28px = 22px + 6px`，设置卡 `24px = 12px + 12px`），并将 `.assistant-message` 阅读行宽扩展至 `min(680px, 100%)`。
  2. **字体**：全局与视频工作区指标栏开启 `font-variant-numeric: tabular-nums` 等宽数字防抖；中文长文升级至 `15px / 1.72` 行高与 `text-wrap: pretty`，清理非标准小数点字重为 `400 / 500 / 600` 三阶。
  3. **留白**：基于零 JS `:empty` 伪元素为对话与图片空白首屏注入沉静品牌锚点，并以 `12px / 28px` 成组问答间距重构呼吸节奏。
  4. **运动**：引入仅合成器属性（`transform` / `opacity` / `scale` / `translate`）弹性曲线与 `@starting-style` + `allow-discrete` 浮层入场，严格包裹于 `@media (prefers-reduced-motion: no-preference)` 内。

本快照覆盖 313 个项目文件、492 节点、1436 条关系，包含回归测试 `tests/p0-side-arc.test.js`。
