import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import handler, { renderTelemetrySvg } from './api/views.js';

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = '';
  return {
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    status(code) { statusCode = code; return this; },
    send(payload) { body = payload; return this; },
    getHeaders() { return headers; },
    getStatus() { return statusCode; },
    getBody() { return body; },
  };
}

// 1. Test static SVG rendering & formatting
const activeSvg = renderTelemetrySvg({ count: 2835, status: 'ACTIVE' });
assert.ok(activeSvg.includes('<svg xmlns="http://www.w3.org/2000/svg"'), 'Valid SVG root');
assert.ok(activeSvg.includes('2,835'), 'Formatted count');
assert.ok(activeSvg.includes('SIGNAL: ACTIVE'), 'Active signal indicator');
assert.ok(activeSvg.includes('TOTAL PROFILE VIEWS'), 'Label present');
assert.ok(activeSvg.includes('SD-2029 // VISITOR TELEMETRY'), 'Technical ID present');

// 2. Write static fallback SVG to ../assets/visitor-telemetry-fallback.svg & ../assets/svg/
const fallbackSvg = renderTelemetrySvg({ count: 2835, status: 'STANDBY' });
fs.writeFileSync(path.resolve('..', 'assets', 'visitor-telemetry-fallback.svg'), fallbackSvg, 'utf8');
fs.writeFileSync(path.resolve('..', 'assets', 'svg', 'visitor-telemetry-fallback.svg'), fallbackSvg, 'utf8');

// Also save an active preview SVG in scratch for visual inspection
fs.writeFileSync(
  'C:\\Users\\SOUVIK\\.gemini\\antigravity\\brain\\05da64ea-e1cb-45b0-9f23-3f1efd2c2a51\\scratch\\telemetry_active_preview.svg',
  activeSvg,
  'utf8'
);

// 3. Test missing env vars -> graceful STANDBY 200
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;
{
  const res = createMockRes();
  await handler({ method: 'GET', query: {} }, res);
  assert.equal(res.getStatus(), 200);
  assert.equal(res.getHeaders()['content-type'], 'image/svg+xml; charset=utf-8');
  assert.ok(res.getHeaders()['cache-control'].includes('no-store'), 'Anti-cache header');
  assert.ok(res.getBody().includes('SIGNAL: STANDBY'));
}

// 4. Test Redis persistence + increment + preview=true + HEAD non-increment
let store = null;
const originalFetch = globalThis.fetch;
globalThis.fetch = async (_url, opts) => {
  const cmds = JSON.parse(opts.body);
  const results = cmds.map(([cmd, _key, val]) => {
    if (cmd === 'SETNX') {
      if (store === null) { store = Number(val); return { result: 1 }; }
      return { result: 0 };
    }
    if (cmd === 'INCR') {
      store += 1;
      return { result: store };
    }
    if (cmd === 'GET') {
      return { result: store };
    }
    throw new Error('Unknown cmd: ' + cmd);
  });
  return { ok: true, async json() { return results; } };
};

process.env.UPSTASH_REDIS_REST_URL = 'https://mock.upstash.io';
process.env.UPSTASH_REDIS_REST_TOKEN = 'mock-token';
process.env.SEED_VIEWS = '2835';

// First real GET -> SETNX(2835) + INCR -> 2836
{
  const res = createMockRes();
  await handler({ method: 'GET', query: {} }, res);
  assert.equal(res.getStatus(), 200);
  assert.ok(res.getBody().includes('2,836'), 'Should seed 2835 and increment to 2,836');
  assert.ok(res.getBody().includes('SIGNAL: ACTIVE'));
}

// Preview GET (?increment=false) -> should NOT increment (stays 2,836)
{
  const res = createMockRes();
  await handler({ method: 'GET', query: { increment: 'false' } }, res);
  assert.ok(res.getBody().includes('2,836'), 'Preview mode must not increment');
}

// HEAD request -> should NOT increment (stays 2,836)
{
  const res = createMockRes();
  await handler({ method: 'HEAD', query: {} }, res);
  assert.ok(res.getBody().includes('2,836'), 'HEAD request must not increment');
}

// Second real GET -> increments to 2,837
{
  const res = createMockRes();
  await handler({ method: 'GET', query: {} }, res);
  assert.ok(res.getBody().includes('2,837'), 'Second real GET increments to 2,837');
}

// 5. Test Redis failure -> graceful STANDBY 200
globalThis.fetch = async () => { throw new Error('Simulated network timeout'); };
{
  const res = createMockRes();
  await handler({ method: 'GET', query: {} }, res);
  assert.equal(res.getStatus(), 200);
  assert.ok(res.getBody().includes('SIGNAL: STANDBY'));
  assert.ok(res.getBody().includes('---'));
}

globalThis.fetch = originalFetch;
console.log('ALL 5 VISITOR TELEMETRY TESTS PASSED!');
