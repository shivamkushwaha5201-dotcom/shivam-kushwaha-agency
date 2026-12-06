import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { Pool } from 'pg';

// These tests intentionally modify the database. Refuse any non-disposable target.
const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error('Set TEST_DATABASE_URL to a disposable local portfolio_integration_test database');
const parsed = new URL(testUrl);
if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(parsed.hostname) || parsed.pathname !== '/portfolio_integration_test' || parsed.search || parsed.hash) {
  throw new Error('Integration tests require a local database named portfolio_integration_test');
}
process.env.DATABASE_URL = testUrl;
process.env.ADMIN_PASSCODE = 'integration-test-passcode-43';
process.env.VERCEL_ENV = 'preview';

const pool = new Pool({ connectionString: testUrl });
await pool.query('DROP TABLE IF EXISTS portfolio_sessions, portfolio_login_guard, portfolio_data');
const { default: api } = await import('../api/index.ts');
const app = express();
app.use((req, res) => {
  req.query.route = new URL(req.url, 'http://localhost').pathname.replace(/^\/api\//, '');
  api(req, res);
});
const server = await new Promise(resolve => {
  const instance = app.listen(0, '127.0.0.1', () => resolve(instance));
});
const base = `http://127.0.0.1:${server.address().port}/api`;
async function call(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(base + path, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  return { status: response.status, body: await response.json() };
}
async function login() {
  const result = await call('/auth/login', { method: 'POST', body: { passcode: process.env.ADMIN_PASSCODE } });
  assert.equal(result.status, 200);
  assert.match(result.body.token, /^[a-f0-9]{64}$/);
  return result.body.token;
}
after(async () => { await new Promise(resolve => server.close(resolve)); await pool.end(); });

test('concurrent authenticated writes preserve the initial portfolio and both changes', async () => {
  const before = await call('/portfolio');
  assert.equal(before.status, 200);
  assert.equal(before.body.launches.length, 38);
  const [one, two] = await Promise.all([login(), login()]);
  const makeLaunch = name => ({ name, productHuntUrl: `https://www.producthunt.com/products/${name.toLowerCase()}`, votes: 1, ranking: 1 });
  const [first, second] = await Promise.all([
    call('/launches', { method: 'POST', token: one, body: makeLaunch('IntegrationAlpha') }),
    call('/launches', { method: 'POST', token: two, body: makeLaunch('IntegrationBeta') }),
  ]);
  assert.equal(first.status, 201);
  assert.equal(second.status, 201);
  const result = await call('/portfolio');
  assert.equal(result.body.launches.length, 40);
  for (const original of before.body.launches) assert.deepEqual(result.body.launches.find(item => item.id === original.id), original);
  assert.ok(result.body.launches.some(item => item.id === first.body.launch.id));
  assert.ok(result.body.launches.some(item => item.id === second.body.launch.id));
  assert.deepEqual(result.body.settings, before.body.settings);
  const logout = await call('/auth/logout', { method: 'POST', token: one });
  assert.equal(logout.status, 200);
  const revoked = await call('/auth/status', { token: one });
  assert.equal(revoked.body.authenticated, false);
  const rejected = await call(`/launches/${first.body.launch.id}`, { method: 'DELETE', token: one });
  assert.equal(rejected.status, 401);
  assert.equal((await call('/auth/status', { token: two })).body.authenticated, true);
  for (const id of [first.body.launch.id, second.body.launch.id]) assert.equal((await call(`/launches/${id}`, { method: 'DELETE', token: two })).status, 200);
  assert.deepEqual((await call('/portfolio')).body, before.body);
});

test('unauthorized, malformed and expired sessions cannot edit data', async () => {
  const payload = { ownerName: 'Unauthorized edit' };
  assert.equal((await call('/settings', { method: 'PUT', body: payload })).status, 401);
  assert.equal((await call('/settings', { method: 'PUT', token: 'not-a-valid-token', body: payload })).status, 401);
  const token = await login();
  const stored = await pool.query('SELECT token_hash FROM portfolio_sessions');
  assert.ok(stored.rows.length > 0);
  assert.ok(stored.rows.every(row => row.token_hash !== token));
  await pool.query("UPDATE portfolio_sessions SET expires_at = now() - interval '1 second'");
  assert.equal((await call('/auth/status', { token })).body.authenticated, false);
  assert.equal((await call('/settings', { method: 'PUT', token, body: payload })).status, 401);
});

test('eleven-digit passcodes are accepted only in preview', async () => {
  const previous = process.env.ADMIN_PASSCODE;
  try {
    process.env.ADMIN_PASSCODE = '12345678901';
    process.env.VERCEL_ENV = 'production';
    assert.equal((await call('/auth/login', { method: 'POST', body: { passcode: '12345678901' } })).status, 503);
    process.env.VERCEL_ENV = 'preview';
    assert.equal((await call('/auth/login', { method: 'POST', body: { passcode: '12345678901' } })).status, 200);
  } finally {
    process.env.ADMIN_PASSCODE = previous;
    process.env.VERCEL_ENV = 'preview';
  }
});

test('login failures trigger the shared database-backed lockout', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call('/auth/login', { method: 'POST', body: { passcode: 'wrong' } })).status, 401);
  assert.equal((await call('/auth/login', { method: 'POST', body: { passcode: 'wrong' } })).status, 429);
});
