/** 开发态课题：增量文本怎样更新而不重置阅读和折叠状态？
 * 状态/边界：不拥有业务历史；DOM/读取位置来自组合；前台按 rAF 合并绘制，后台暂停绘制并切回时 flush。
 * 扩展：扩展内容呈现时分别验收文本转义与视图连续性。
 * 契约：docs/contracts/stream-painter.json；局部宿主不替代完整 F/C/H/Q。
 */
import { replyMetricsMarkup } from './usage.js';
import { reasoningContentMarkup } from './view-markup.js';
/** Updates only the current reply DOM; preserves reader position and disclosure state. */
export function createStreamPainter({
  app, get, saveLocal, recordScrollDiagnostic, render, messageMarkup,
  isDisposed = () => false,
  requestAnimationFrame: raf = null,
  cancelAnimationFrame: caf = null,
  document: doc = null,
  now = Date.now,
  saveThrottleMs = 500,
}) {
  let pending = null, rafId = null, lastSaveAt = 0;

  function cancelFrame() {
    if (rafId !== null) {
      try { caf?.(rafId); } catch {}
      rafId = null;
    }
  }

  function commit(d, message) {
    if (isDisposed()) return;
    if (get() !== d) return;
    const follow = app.scrollHeight - app.clientHeight - app.scrollTop <= 32;
    let node = app.querySelector(`[data-stream-message="${message.id}"]`);
    if (!node) {
      const loading = app.querySelector('.api-loading')?.closest?.('.message');
      if (!loading?.insertAdjacentHTML) { render(); return; }
      loading.insertAdjacentHTML('beforebegin', messageMarkup(message));
      node = app.querySelector(`[data-stream-message="${message.id}"]`);
      if (!node) return;
    }
    if (message.reasoningText) {
      let reasoning = node.querySelector('.reasoning-content');
      if (!reasoning) {
        node.querySelector('.reply-text').insertAdjacentHTML('beforebegin', reasoningContentMarkup(message));
        reasoning = node.querySelector('.reasoning-content');
      }
      reasoning.querySelector('.reasoning-text').textContent = message.reasoningText;
      reasoning.querySelector('summary').textContent = message.incomplete ? '模型公开思考 · 未完成' : '模型公开思考';
    }
    node.querySelector('.reply-text').textContent = message.text;
    node.querySelector('.assistant-label').textContent = message.incomplete ? '未完成 · 未加入上下文' : message.streaming ? '正在回复…' : '模型回复';
    if (message.metrics && !node.querySelector('.reply-metrics')) node.querySelector('.assistant-message').insertAdjacentHTML('beforeend', `<div class="reply-metrics">${replyMetricsMarkup(message.metrics)}</div>`);
    if (follow) { recordScrollDiagnostic('stream-follow-write', app.scrollHeight - app.scrollTop); app.scrollTop = app.scrollHeight; }
  }

  function maybeSave(force) {
    const t = now();
    if (force || !lastSaveAt || (t - lastSaveAt) >= saveThrottleMs) {
      lastSaveAt = t;
      saveLocal();
    }
  }

  function flush() {
    cancelFrame();
    if (!pending || isDisposed()) { pending = null; return; }
    const { d, message } = pending;
    pending = null;
    commit(d, message);
  }

  function paintStream(d, message) {
    if (isDisposed()) return;
    const useRaf = typeof raf === 'function' && Boolean(message?.streaming);
    if (!useRaf) {
      cancelFrame();
      pending = null;
      maybeSave(true);
      commit(d, message);
      return;
    }
    maybeSave(false);
    pending = { d, message };
    if (doc?.visibilityState === 'hidden') return;
    if (rafId !== null) return;
    rafId = raf(() => {
      rafId = null;
      flush();
    });
  }

  paintStream.flush = flush;
  paintStream.dispose = () => { cancelFrame(); pending = null; };
  return paintStream;
}
