import test from 'node:test';
import assert from 'node:assert/strict';
import { collectTextStream } from '../src/stream.js';
import { createStreamPainter } from '../src/stream-painter.js';
import { AppError, generateText } from '../src/core.js';

const sse = frames => new Response(frames.map(f => `data: ${typeof f === 'string' ? f : JSON.stringify(f)}\n\n`).join(''), {
  headers: { 'content-type': 'text/event-stream' }
});

test('A1: OpenAI-compatible SSE tolerates data: null heartbeat frames without aborting', async () => {
  const deltas = [];
  const res = sse([
    { choices: [{ index: 0, delta: { content: '你好' } }] },
    'null',
    { choices: [{ index: 0, delta: { content: '世界' }, finish_reason: 'stop' }] },
    '[DONE]'
  ]);
  const out = await collectTextStream(res, {
    protocol: 'openai',
    onDelta: d => deltas.push(d),
    error: (c, m) => new AppError(c, m)
  });
  assert.equal(out.choices[0].message.content, '你好世界');
  assert.deepEqual(deltas, ['你好', '世界']);
});

test('A1: Non-stream JSON mode sends stream: false and parses full JSON response', async () => {
  let capturedBody = null;
  const fetchImpl = async (_url, init) => {
    capturedBody = JSON.parse(init.body);
    return new Response(JSON.stringify({
      choices: [{ message: { role: 'assistant', content: '非流式直出' }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 5, completion_tokens: 4, total_tokens: 9 }
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const res = await generateText({
    config: { protocol: 'openai', url: 'https://api.example.com/v1', trustedTarget: 'https://api.example.com/v1', key: 'sk-test', model: 'qwen3.8-flash' },
    messages: [{ role: 'user', content: 'hi' }],
    fetchImpl
  });
  assert.equal(capturedBody.stream, false);
  assert.equal(res.text, '非流式直出');
});

test('A3: StreamPainter coalesces 50 deltas into 1 rAF paint, pauses when hidden, flushes on visible, and throttles saveLocal', () => {
  let textWrites = 0, saveCalls = 0, rafCallbacks = [], nowVal = 1000;
  const textNode = { _v: '', set textContent(v) { this._v = v; textWrites++; }, get textContent() { return this._v; } };
  const labelNode = { textContent: '' };
  const node = { querySelector: s => s === '.reply-text' ? textNode : labelNode };
  const app = { scrollHeight: 1000, clientHeight: 500, scrollTop: 500, querySelector: () => node };
  const doc = { visibilityState: 'visible' };
  const d = {};
  const paint = createStreamPainter({
    app, get: () => d, saveLocal: () => saveCalls++, recordScrollDiagnostic: () => {},
    render: () => { throw new Error('unexpected render'); }, messageMarkup: () => '',
    requestAnimationFrame: cb => { rafCallbacks.push(cb); return rafCallbacks.length; },
    cancelAnimationFrame: () => { rafCallbacks = []; },
    document: doc, now: () => nowVal, saveThrottleMs: 500
  });

  for (let i = 1; i <= 50; i++) {
    nowVal += 5;
    paint(d, { id: 1, text: 'chunk-' + i, streaming: true });
  }
  assert.equal(rafCallbacks.length, 1, 'should coalesce 50 deltas into 1 rAF');
  assert.equal(textWrites, 0, 'no synchronous DOM write before rAF fires');
  assert.equal(saveCalls, 1, 'saveLocal throttled to 1 call within 500ms');

  rafCallbacks.shift()();
  assert.equal(textWrites, 1);
  assert.equal(textNode.textContent, 'chunk-50');

  doc.visibilityState = 'hidden';
  paint(d, { id: 1, text: 'chunk-bg', streaming: true });
  assert.equal(rafCallbacks.length, 0, 'no rAF scheduled while tab is hidden');
  assert.equal(textNode.textContent, 'chunk-50');

  doc.visibilityState = 'visible';
  paint.flush();
  assert.equal(textNode.textContent, 'chunk-bg');

  paint(d, { id: 1, text: 'chunk-final', streaming: false });
  assert.equal(textNode.textContent, 'chunk-final');
  assert.equal(saveCalls, 2);
});

import { readFile } from 'node:fs/promises';
test('editorial craft polish enforces concentric radii, tabular numerals, CJK rhythm, empty-state anchor and reduced-motion-safe transitions', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
  const vcss = await readFile(new URL('../src/video-workspace.css', import.meta.url), 'utf8');
  assert.match(css, /\.composer-area \.compose\s*\{[^}]*padding:\s*6px;\s*border-radius:\s*28px/);
  assert.match(css, /\.setup-card\s*\{[^}]*border-radius:\s*24px;\s*padding:\s*20px/);
  assert.match(css, /\.assistant-message\s*\{[^}]*max-width:\s*min\(680px,\s*100%\)/);
  assert.match(css, /font-variant-numeric:\s*tabular-nums/);
  assert.match(vcss, /font-variant-numeric:\s*tabular-nums/);
  assert.match(css, /\.reply-text\s*\{[^}]*font-size:\s*15px;\s*line-height:\s*1\.72/);
  assert.match(css, /#thread\[aria-label="对话历史"\] > \.thread-inner:empty::before/);
  assert.match(css, /@media \(prefers-reduced-motion: no-preference\)/);
  assert.match(css, /@starting-style/);
});
