import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Pool } from 'pg';

const url = new URL(process.env.TEST_DATABASE_URL || 'postgres://invalid/invalid');
if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/portfolio_integration_test' || url.search || url.hash) {
  throw new Error('Requires an isolated local portfolio_integration_test database');
}
process.env.DATABASE_URL = url.toString();
process.env.ADMIN_PASSCODE = 'isolated-test-passcode-only';
const { handler } = await import('../netlify/functions/portfolio.ts');
const pool = new Pool({ connectionString: url.toString() });
const event = (method, path, body, token) => ({
  httpMethod: method,
  path,
  headers: { host: 'localhost', ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: 'Bearer ' + token } : {}) },
  queryStringParameters: null,
  multiValueQueryStringParameters: null,
  requestContext: { identity: {} },
  body: body ? JSON.stringify(body) : null,
  isBase64Encoded: false
});
try {
  const first = await handler(event('GET', '/api/portfolio'), {});
  assert.equal(first.statusCode, 200);
  const data = JSON.parse(first.body);
  assert.equal(data.launches.length, 38);
  const login = await handler(event('POST', '/.netlify/functions/portfolio/auth/login', { passcode: process.env.ADMIN_PASSCODE }), {});
  assert.equal(login.statusCode, 200);
  const token = JSON.parse(login.body).token;
  assert.equal((await handler(event('GET', '/api/auth/status', null, token), {})).statusCode, 200);
  assert.equal((await handler(event('PUT', '/api/settings', { ownerName: 'unauthorized' }), {})).statusCode, 401);

  // Backup and restore only this throwaway CI database; compare every field and array order.
  const backup = join(tmpdir(), 'isolated-portfolio-backup.json');
  await writeFile(backup, JSON.stringify(data), { mode: 0o600 });
  await pool.query('DELETE FROM portfolio_data WHERE id = 1');
  const restored = JSON.parse(await readFile(backup, 'utf8'));
  await pool.query('INSERT INTO portfolio_data (id, data) VALUES (1, $1::jsonb)', [JSON.stringify(restored)]);
  const result = await handler(event('GET', '/api/portfolio'), {});
  assert.deepEqual(JSON.parse(result.body), data);
  console.log('Netlify API paths, authorization and isolated 38-record backup/restore passed');
} finally {
  await pool.end();
}
