import test from 'node:test';
import assert from 'node:assert/strict';
import blogSeo, { transformPublishedHtml } from '../netlify/edge-functions/blog-seo.js';

const html = '<html><head><meta name="robots" content="noindex, follow"/><link rel="canonical" href="https://axentailabs.com/blogs/example"/><script type="application/ld+json">{"@type":"BlogPosting","url":"https://axentailabs.com/blogs/example","headline":"A real post"}</script></head><body><article>Original content</article></body></html>';
const listing = '<a href="/blogs/example">Example</a>';
function context(content = html, options = {}) { return { next: async () => new Response(content, { status: options.status || 200, headers: options.headers || { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store' } }) }; }
async function run(path = '/blogs/example', ctx = context(), host = 'www.axentailabs.com') { return blogSeo(new Request(`https://${host}${path}`), ctx); }

test('rewrites canonical, robots and structured URLs for publicly listed posts while preserving body', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(listing, { status: 200, headers: { 'content-type': 'text/html' } });
  try {
    const res = await run(); const text = await res.text();
    assert.match(text, /content="index, follow"/); assert.match(text, /href="https:\/\/www\.axentailabs\.com\/blogs\/example"/);
    assert.match(text, /"url":"https:\/\/www\.axentailabs\.com\/blogs\/example"/); assert.match(text, /<article>Original content<\/article>/);
    assert.equal(res.headers.get('cache-control'), 'private, no-store');
  } finally { globalThis.fetch = originalFetch; }
});
test('does not index unlisted articles or when listing is unavailable', async () => {
  const old = globalThis.fetch;
  try { for (const fetcher of [async () => new Response('<a href="/blogs/other">Other</a>', { headers: { 'content-type': 'text/html' } }), async () => { throw new Error('offline'); }]) { globalThis.fetch = fetcher; assert.equal(await (await run()).text(), html); } } finally { globalThis.fetch = old; }
});
test('leaves errors, non-html, other robots headers and previews untouched', async () => {
  for (const [path, ctx, host] of [ ['/blogs/missing',context('not found',{status:404}),'www.axentailabs.com'], ['/blogs/example',context(html,{headers:{'content-type':'application/json'}}),'www.axentailabs.com'], ['/blogs/example',context(html,{headers:{'content-type':'text/html','x-robots-tag':'noindex'}}),'www.axentailabs.com'], ['/blogs/example',context(html),'preview.netlify.app'] ]) {
    const result=await run(path,ctx,host); assert.equal(await result.text(), path === '/blogs/missing' ? 'not found' : html);
  }
});
test('only rewrites expected metadata for the requested canonical path', () => {
  assert.equal(transformPublishedHtml(html, '/blogs/different'), null);
  assert.equal(transformPublishedHtml(html.replace('noindex, follow','noindex, nofollow'), '/blogs/example'), null);
  assert.equal(transformPublishedHtml(html.replace('</head>','<meta name="googlebot" content="noindex"/></head>'), '/blogs/example'), null);
  assert.equal(transformPublishedHtml(html.replace('</head>','<meta name="robots" content="noindex"/></head>'), '/blogs/example'), null);
});
test('rewrites the listing without altering article links', async () => {
  const index = html.replaceAll('/blogs/example','/blogs');
  const result = await run('/blogs', context(index));
  assert.match(await result.text(), /href="https:\/\/www\.axentailabs\.com\/blogs"/);
});

test('concurrent checks share one listing request without caching it afterward', async () => {
  const old = globalThis.fetch; let calls = 0;
  globalThis.fetch = async () => { calls++; await new Promise(resolve => setTimeout(resolve, 10)); return new Response(listing, { headers: { 'content-type': 'text/html' } }); };
  try {
    const results = await Promise.all([run(), run()]);
    assert.equal(calls, 1);
    for (const response of results) assert.match(await response.text(), /content="index, follow"/);
    await run(); assert.equal(calls, 2);
  } finally { globalThis.fetch = old; }
});

test('a newly listed published article is eligible without a code change', async () => {
  const old = globalThis.fetch;
  globalThis.fetch = async () => new Response('<a href="/blogs/future-launch">New</a>', { headers: { 'content-type': 'text/html' } });
  try {
    const future = html.replaceAll('/blogs/example', '/blogs/future-launch');
    const result = await run('/blogs/future-launch', context(future));
    const text = await result.text();
    assert.match(text, /content="index, follow"/);
    assert.match(text, /href="https:\/\/www\.axentailabs\.com\/blogs\/future-launch"/);
  } finally { globalThis.fetch = old; }
});


test('isolated immutable preview can test canonicals while remaining noindex', async () => {
  const old = globalThis.fetch; globalThis.fetch = async () => new Response(listing, { headers: { 'content-type': 'text/html' } });
  try {
    const response = await blogSeo(new Request('https://abc123--axentailabs-isolated-staging.netlify.app/blogs/example'), { ...context(html, { headers: { 'content-type': 'text/html', 'x-robots-tag': 'noindex, nofollow' } }), site: { name: 'axentailabs-isolated-staging' } });
    const content = await response.text();
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.equal(response.headers.get('x-axent-blog-seo-preview'), 'eligible');
    assert.match(content, /content="noindex, follow"/);
    assert.match(content, /href="https:\/\/www\.axentailabs\.com\/blogs\/example"/);
  } finally { globalThis.fetch = old; }
});
