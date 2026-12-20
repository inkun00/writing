import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';

const folder = new URL('../', import.meta.url);
const request = (data, extra = {}, method = 'POST') => new Request('https://writing.example/api/sensory', {
  method,
  headers: { 'content-type': 'application/json', 'x-classroom-code': 'classroom-fixture-2026', ...extra },
  body: method === 'POST' ? JSON.stringify(data) : undefined,
});
const env = { UPSTAGE_API_KEY: 'fake-test-key', WRITING_ACCESS_CODE: 'classroom-fixture-2026' };
const fixture = { action: 'recommend', sentence: '바람이 불었다.', mood: '차분하고 조용한', excluded: [] };

test('browser and old provider scripts no longer contain an Upstage credential', () => {
  const files = ['src/App.jsx', 'test_json.mjs', 'test_upstage.cjs', 'test_upstage.mjs'];
  const publicCredential = new RegExp('\\bup_' + '[A-Za-z0-9_-]{12,}\\b|api\\.upstage\\.ai');
  for (const file of files) {
    const url = new URL(file, folder);
    if (existsSync(url)) assert.equal(publicCredential.test(readFileSync(url, 'utf8')), false, file);
  }
});

test('rejects requests with no access code, no server config, cross-origin JSON, or oversized input before upstream', async () => {
  const { handleSensory } = await import('../api/sensory.mjs');
  const denyFetch = () => assert.fail('upstream called unexpectedly');
  for (const [req, config, status] of [
    [request(fixture, { 'x-classroom-code': '' }), env, 401],
    [request(fixture), {}, 503],
    [request(fixture, { origin: 'https://other.example' }), env, 403],
    [request({ ...fixture, sentence: '가'.repeat(501) }), env, 400],
    [request(fixture, {}, 'GET'), env, 405],
    [request({ ...fixture, excluded: ['가'.repeat(5000)] }), env, 413],
    [request({ ...fixture, model: 'another-model', messages: [] }), env, 400],
  ]) {
    assert.equal((await handleSensory(req, config, denyFetch)).status, status);
  }
});

test('both actions use the fixed upstream endpoint, server key and a bounded output', async () => {
  const { handleSensory } = await import('../api/sensory.mjs');
  for (const input of [fixture, { action: 'rewrite', sentence: fixture.sentence, word: '살랑살랑' }]) {
    const response = await handleSensory(request(input), env, async (url, init) => {
      assert.equal(url, 'https://api.upstage.ai/v1/chat/completions');
      assert.equal(init.headers.authorization, 'Bearer fake-test-key');
      assert.equal(init.redirect, 'error');
      const body = JSON.parse(init.body);
      assert.equal(body.model, 'solar-pro4');
      assert.ok(body.max_tokens <= 700);
      assert.match(body.messages[1].content, /바람이 불었다/);
      return Response.json({ choices: [{ message: { content: '가상의 응답' } }], internal: 'not for browser' });
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { content: '가상의 응답' });
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
});

test('upstream errors are not leaked to the browser', async () => {
  const { handleSensory } = await import('../api/sensory.mjs');
  const res = await handleSensory(request(fixture), env, async () => new Response('private fixture', { status: 401 }));
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: 'upstream_unavailable' });
});
