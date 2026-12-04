import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { Pool, type PoolClient } from 'pg';
import seed from '../data/portfolio.json' with { type: 'json' };
import { validateLaunchPayload } from '../src/portfolioValidation';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));
app.use((_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3, connectionTimeoutMillis: 10000 });
const hash = (value: string) => crypto.createHmac('sha256', process.env.ADMIN_PASSCODE || '').update(value).digest('hex');

async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

let ready: Promise<void> | undefined;
function initialize() {
  if (!process.env.DATABASE_URL) throw new Error('Database is not configured');
  if (!ready) ready = (async () => {
    await pool.query('CREATE TABLE IF NOT EXISTS portfolio_data (id integer PRIMARY KEY CHECK (id = 1), data jsonb NOT NULL)');
    await pool.query('CREATE TABLE IF NOT EXISTS portfolio_sessions (token_hash text PRIMARY KEY, expires_at timestamptz NOT NULL)');
    await pool.query('CREATE TABLE IF NOT EXISTS portfolio_login_guard (id integer PRIMARY KEY CHECK (id = 1), failures integer NOT NULL DEFAULT 0, locked_until timestamptz)');
    await pool.query('INSERT INTO portfolio_data (id, data) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING', [JSON.stringify(seed)]);
    await pool.query('INSERT INTO portfolio_login_guard (id) VALUES (1) ON CONFLICT (id) DO NOTHING');
  })().catch(error => { ready = undefined; throw error; });
  return ready;
}
function bearer(req: Request) {
  const value = req.get('authorization') || '';
  return value.startsWith('Bearer ') ? value.slice(7).trim() : '';
}
async function authenticated(client: PoolClient, req: Request) {
  const token = bearer(req);
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  const result = await client.query('SELECT 1 FROM portfolio_sessions WHERE token_hash = $1 AND expires_at > now()', [hash(token)]);
  return result.rowCount === 1;
}
function passcodeValid(passcode: string, expected: string) {
  const a = Buffer.from(passcode);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function handler(fn: (req: Request, res: Response, client: PoolClient) => Promise<void>) {
  return async (req: Request, res: Response) => {
    const sendJson = res.json.bind(res);
    try {
      await initialize();
      let responseBody: unknown;
      res.json = ((body: unknown) => { responseBody = body; return res; }) as Response['json'];
      await transaction(client => fn(req, res, client));
      res.json = sendJson;
      sendJson(responseBody);
    } catch {
      res.json = sendJson;
      if (!res.headersSent) res.status(503).json({ error: 'Portfolio service temporarily unavailable.' });
    }
  };
}
app.get('/api/portfolio', handler(async (_req, res, client) => {
  const result = await client.query('SELECT data FROM portfolio_data WHERE id = 1');
  res.json(result.rows[0].data);
}));
app.get('/api/auth/status', handler(async (req, res, client) => {
  res.json({ initialized: true, authenticated: await authenticated(client, req) });
}));
app.post('/api/auth/setup', (_req, res) => {
  res.status(403).json({ error: 'Admin passcode must be configured by the deployment owner.' });
});
app.post('/api/auth/login', handler(async (req, res, client) => {
  const expected = process.env.ADMIN_PASSCODE?.trim() || '';
  if (expected.length < 16) { res.status(503).json({ error: 'Admin sign-in is not configured.' }); return; }
  const guard = (await client.query('SELECT failures, locked_until FROM portfolio_login_guard WHERE id = 1 FOR UPDATE')).rows[0];
  if (guard.locked_until && new Date(guard.locked_until).getTime() > Date.now()) {
    res.status(429).json({ error: 'Too many attempts. Try again later.' }); return;
  }
  const supplied = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcodeValid(supplied, expected)) {
    await client.query("UPDATE portfolio_login_guard SET failures = CASE WHEN locked_until < now() THEN 1 ELSE failures + 1 END, locked_until = CASE WHEN (CASE WHEN locked_until < now() THEN 1 ELSE failures + 1 END) >= 5 THEN now() + interval '15 minutes' ELSE NULL END WHERE id = 1");
    res.status(401).json({ error: 'Invalid admin passcode.' }); return;
  }
  await client.query('UPDATE portfolio_login_guard SET failures = 0, locked_until = NULL WHERE id = 1');
  await client.query('DELETE FROM portfolio_sessions WHERE expires_at <= now()');
  const token = crypto.randomBytes(32).toString('hex');
  await client.query("INSERT INTO portfolio_sessions (token_hash, expires_at) VALUES ($1, now() + interval '12 hours')", [hash(token)]);
  res.json({ authenticated: true, token });
}));
app.post('/api/auth/logout', handler(async (req, res, client) => {
  const token = bearer(req);
  if (token) await client.query('DELETE FROM portfolio_sessions WHERE token_hash = $1', [hash(token)]);
  res.json({ authenticated: false });
}));
app.use('/api', handler(async (req, res, client) => {
  if (!await authenticated(client, req)) { res.status(401).json({ error: 'Unauthorized.' }); return; }
  const { rows } = await client.query('SELECT data FROM portfolio_data WHERE id = 1 FOR UPDATE');
  const db = rows[0].data;
  const path = req.path;
  const id = path.startsWith('/launches/') ? decodeURIComponent(path.slice('/launches/'.length)) : '';
  if ((req.method === 'POST' && path === '/launches') || (req.method === 'PUT' && id)) {
    const existing = id ? db.launches.find((item: any) => item.id === id) : db.launches.find((item: any) =>
      (req.body?.productHuntUrl && item.productHuntUrl.toLowerCase() === String(req.body.productHuntUrl).trim().toLowerCase()) ||
      (req.body?.name && item.name.toLowerCase() === String(req.body.name).trim().toLowerCase()));
    if (id && !existing) { res.status(404).json({ error: 'Launch not found.' }); return; }
    const validation = validateLaunchPayload(req.body || {}, db.launches, existing?.id);
    if (!validation.valid || !validation.sanitized) { res.status(400).json({ error: validation.error }); return; }
    const now = new Date().toISOString();
    const launch = { ...(existing || { id: crypto.randomUUID(), createdAt: now }), ...validation.sanitized, updatedAt: now };
    if (existing) db.launches[db.launches.findIndex((item: any) => item.id === existing.id)] = launch;
    else db.launches.push(launch);
    await client.query('UPDATE portfolio_data SET data = $1::jsonb WHERE id = 1', [JSON.stringify(db)]);
    res.status(existing ? 200 : 201).json({ launch, warning: validation.warning }); return;
  }
  if (req.method === 'DELETE' && id) {
    if (!db.launches.some((item: any) => item.id === id)) { res.status(404).json({ error: 'Launch not found.' }); return; }
    db.launches = db.launches.filter((item: any) => item.id !== id);
    await client.query('UPDATE portfolio_data SET data = $1::jsonb WHERE id = 1', [JSON.stringify(db)]);
    res.json({ deletedId: id }); return;
  }
  if (req.method === 'PUT' && path === '/settings') {
    const { ownerName, aboutText, productHuntProfileUrl, timeZone } = req.body || {};
    if (typeof ownerName !== 'string' || !ownerName.trim()) { res.status(400).json({ error: 'Portfolio name cannot be empty.' }); return; }
    const zone = typeof timeZone === 'string' && timeZone.trim() ? timeZone.trim() : 'America/Los_Angeles';
    try { Intl.DateTimeFormat(undefined, { timeZone: zone }); } catch { res.status(400).json({ error: 'Invalid time zone.' }); return; }
    db.settings = { ownerName: ownerName.trim(), aboutText: typeof aboutText === 'string' ? aboutText.trim() : '', productHuntProfileUrl: typeof productHuntProfileUrl === 'string' && productHuntProfileUrl.trim() ? productHuntProfileUrl.trim() : 'https://www.producthunt.com', timeZone: zone };
    await client.query('UPDATE portfolio_data SET data = $1::jsonb WHERE id = 1', [JSON.stringify(db)]);
    res.json({ settings: db.settings }); return;
  }
  res.status(404).json({ error: 'Not found.' });
}));
export default function handle(req: Request, res: Response) {
  const route = req.query.route;
  if (typeof route !== 'string' || !/^[a-zA-Z0-9/-]+$/.test(route)) {
    res.status(404).json({ error: 'Not found.' });
    return;
  }
  req.url = '/api/' + route;
  app(req, res);
}
