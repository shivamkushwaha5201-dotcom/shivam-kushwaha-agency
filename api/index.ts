import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { Pool, type PoolClient } from 'pg';
import seed from '../data/portfolio.json' with { type: 'json' };
import type { LaunchRecord } from '../server';

interface UrlValidationResult {
  valid: boolean;
  error?: string;
  isProductHuntDomain: boolean;
  warning?: string;
}

function validateLaunchUrl(rawUrl: string): UrlValidationResult {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return {
      valid: false,
      error: 'Product Hunt launch URL is required.',
      isProductHuntDomain: false,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return {
      valid: false,
      error:
        'Malformed URL. Please enter a complete URL starting with https://',
      isProductHuntDomain: false,
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'URL must use http:// or https:// protocol.',
      isProductHuntDomain: false,
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isPh =
    host === 'producthunt.com' ||
    host === 'www.producthunt.com' ||
    host.endsWith('.producthunt.com');

  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  if (isPh && cleanPath === '') {
    return {
      valid: false,
      error:
        'Please provide a specific Product Hunt launch page URL (e.g. https://www.producthunt.com/products/your-product), not the generic Product Hunt homepage.',
      isProductHuntDomain: true,
    };
  }

  if (!isPh) {
    return {
      valid: true,
      isProductHuntDomain: false,
      warning: `Warning: "${parsed.hostname}" is not a standard producthunt.com domain.`,
    };
  }

  return {
    valid: true,
    isProductHuntDomain: true,
  };
}

function validateLaunchPayload(
  body: Record<string, unknown>,
  existingLaunches: LaunchRecord[],
  editingId?: string
): {
  valid: boolean;
  error?: string;
  warning?: string;
  sanitized?: Omit<LaunchRecord, 'id' | 'createdAt' | 'updatedAt'>;
} {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) {
    return { valid: false, error: 'Product name is required.' };
  }
  if (name.length > 120) {
    return {
      valid: false,
      error: 'Product name must be 120 characters or fewer.',
    };
  }

  const productHuntUrl =
    typeof body.productHuntUrl === 'string' ? body.productHuntUrl.trim() : '';
  const urlCheck = validateLaunchUrl(productHuntUrl);
  if (!urlCheck.valid) {
    return { valid: false, error: urlCheck.error };
  }

  const duplicateUrlLaunch = existingLaunches.find(
    (item) =>
      item.id !== editingId &&
      item.productHuntUrl.toLowerCase() === productHuntUrl.toLowerCase()
  );
  if (duplicateUrlLaunch) {
    return {
      valid: false,
      error: `This URL is already used by "${duplicateUrlLaunch.name}". Every launch must have its own unique Product Hunt URL.`,
    };
  }

  const rawVotes = body.votes;
  if (rawVotes === undefined || rawVotes === null || rawVotes === '') {
    return { valid: false, error: 'Total votes is required.' };
  }
  const votes = Number(rawVotes);
  if (!Number.isInteger(votes) || votes < 0) {
    return {
      valid: false,
      error: 'Total votes must be a whole number (0 or greater).',
    };
  }

  const rawRanking = body.ranking;
  if (rawRanking === undefined || rawRanking === null || rawRanking === '') {
    return { valid: false, error: 'Final ranking is required.' };
  }
  const parsedRanking =
    typeof rawRanking === 'string'
      ? Number(rawRanking.replace(/^#/, '').trim())
      : Number(rawRanking);

  if (!Number.isInteger(parsedRanking) || parsedRanking < 1) {
    return {
      valid: false,
      error: 'Final ranking must be a positive integer (e.g. 1 for #1).',
    };
  }

  const rawWeekRanking = body.weekRanking;
  let parsedWeekRanking: number | undefined = undefined;
  if (
    rawWeekRanking !== undefined &&
    rawWeekRanking !== null &&
    rawWeekRanking !== ''
  ) {
    parsedWeekRanking =
      typeof rawWeekRanking === 'string'
        ? Number(rawWeekRanking.replace(/^#/, '').trim())
        : Number(rawWeekRanking);

    if (!Number.isInteger(parsedWeekRanking) || parsedWeekRanking < 1) {
      return {
        valid: false,
        error: 'Week ranking must be a positive integer when provided.',
      };
    }
  }

  const rawLaunchDate =
    typeof body.launchDate === 'string' ? body.launchDate.trim() : '';
  let launchDate: string | undefined = undefined;
  if (rawLaunchDate !== '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(rawLaunchDate)) {
      return {
        valid: false,
        error:
          'Internal launch date must be in YYYY-MM-DD format when provided.',
      };
    }
    const parsedDate = new Date(`${rawLaunchDate}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      return { valid: false, error: 'Invalid calendar date for launch date.' };
    }
    launchDate = rawLaunchDate;
  }

  const logoUrl =
    typeof body.logoUrl === 'string' && body.logoUrl.trim() !== ''
      ? body.logoUrl.trim()
      : undefined;

  if (logoUrl && !logoUrl.startsWith('data:image/')) {
    try {
      const parsedLogo = new URL(logoUrl);
      if (parsedLogo.protocol !== 'http:' && parsedLogo.protocol !== 'https:') {
        return {
          valid: false,
          error:
            'Optional logo URL must be a valid http(s) URL or uploaded image.',
        };
      }
    } catch {
      return {
        valid: false,
        error: 'Optional logo URL is malformed.',
      };
    }
  }

  return {
    valid: true,
    warning: urlCheck.warning,
    sanitized: {
      name,
      productHuntUrl,
      votes,
      ranking: parsedRanking,
      weekRanking: parsedWeekRanking,
      launchDate,
      needsDateConfirmation: launchDate
        ? false
        : Boolean(body.needsDateConfirmation),
      logoUrl,
    },
  };
}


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
    } catch (error) {
      const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
      const safeCodes = ['28P01', '3D000', '42501', 'ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'ECONNRESET', 'ERR_INVALID_URL'];
      console.error('Portfolio database request failed', { category: safeCodes.includes(code) ? code : 'other' });
      res.json = sendJson;
      if (!res.headersSent) res.status(503).json({ error: 'Portfolio service temporarily unavailable.' });
    }
  };
}
// Let crawlers fetch public portfolio data for rendering without indexing the JSON endpoint.
app.get('/api/portfolio', (_req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex');
  next();
}, handler(async (_req, res, client) => {
  const result = await client.query('SELECT data FROM portfolio_data WHERE id = 1');
  res.json(result.rows[0].data);
}));
app.get('/api/auth/status', handler(async (req, res, client) => {
  res.json({ initialized: true, configured: (process.env.ADMIN_PASSCODE?.trim().length || 0) >= 16 || (process.env.VERCEL_ENV === 'preview' && /^\d{11}$/.test(process.env.ADMIN_PASSCODE?.trim() || '')), authenticated: await authenticated(client, req) });
}));
app.post('/api/auth/setup', (_req, res) => {
  res.status(403).json({ error: 'Admin passcode must be configured by the deployment owner.' });
});
app.post('/api/auth/login', handler(async (req, res, client) => {
  const expected = process.env.ADMIN_PASSCODE?.trim() || '';
  const validPreviewPin =
    process.env.VERCEL_ENV === 'preview' && /^\d{11}$/.test(expected);
  if (expected.length < 16 && !validPreviewPin) {
    console.error('Admin passcode configuration check failed', { isPreview: process.env.VERCEL_ENV === 'preview', hasElevenDigits: /^\d{11}$/.test(expected), hasValue: Boolean(expected) });
    res.status(503).json({ error: 'Admin sign-in is unavailable. Contact the site owner.' });
    return;
  }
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
