// Adapt only publicly listed RankmyBlog pages; unknown or changed responses pass through.
const PROVIDER_INDEX = 'https://rankmy.blog/proxy/axentailabs.com/blogs';
const SITE_ORIGIN = 'https://www.axentailabs.com';

// Coalesce concurrent checks without retaining the provider's private, no-store response.
let listingInFlight;
function getPublishedListing() {
  if (!listingInFlight) {
    listingInFlight = (async () => {
      const response = await fetch(PROVIDER_INDEX, { headers: { accept: 'text/html' }, signal: AbortSignal.timeout(5000) });
      if (!response.ok || !response.headers.get('content-type')?.toLowerCase().includes('text/html')) return null;
      return response.text();
    })().finally(() => { listingInFlight = undefined; });
  }
  return listingInFlight;
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2];
}
function changeAttribute(tag, name, value) {
  return tag.replace(new RegExp(`(\\b${name}\\s*=\\s*)(["'])(.*?)\\2`, 'i'), (_, prefix, quote) => `${prefix}${quote}${value}${quote}`);
}
function normalize(path) { return path.replace(/\/+$/, '') || '/'; }
function isListed(html, path) {
  for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>/gi)) {
    try {
      const url = new URL(match[2].replaceAll('&amp;', '&'), SITE_ORIGIN);
      if (['www.axentailabs.com', 'axentailabs.com'].includes(url.hostname) && normalize(url.pathname) === path) return true;
    } catch { /* Ignore malformed links. */ }
  }
  return false;
}
function fixStructuredUrls(value, key = '') {
  if (Array.isArray(value)) return value.map((item) => fixStructuredUrls(item, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixStructuredUrls(v, k)]));
  if (typeof value === 'string' && ['url', '@id', 'item'].includes(key)) {
    try { const url = new URL(value); if (url.hostname === 'axentailabs.com' && ['http:', 'https:'].includes(url.protocol)) { url.hostname = 'www.axentailabs.com'; url.protocol = 'https:'; return url.href; } } catch { /* Not a URL. */ }
  }
  return value;
}
export function transformPublishedHtml(html, pathname, indexable = true) {
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head\s*>/i);
  if (!head) return null;
  const tags = head[0].match(/<(?:meta|link)\b[^>]*>/gi) || [];
  const robots = tags.filter((tag) => /^<meta\b/i.test(tag) && attribute(tag, 'name')?.toLowerCase() === 'robots');
  const otherCrawlerTags = tags.filter((tag) => /^<meta\b/i.test(tag) && attribute(tag, 'name')?.toLowerCase() === 'googlebot');
  if (otherCrawlerTags.some((tag) => /(?:^|[,\s])noindex(?:$|[,\s])/i.test(attribute(tag, 'content') || ''))) return null;
  const canonicals = tags.filter((tag) => /^<link\b/i.test(tag) && attribute(tag, 'rel')?.toLowerCase().split(/\s+/).includes('canonical'));
  if (robots.length !== 1 || canonicals.length !== 1 || !/^\s*noindex\s*,\s*follow\s*$/i.test(attribute(robots[0], 'content') || '')) return null;
  try {
    const canonical = new URL(attribute(canonicals[0], 'href'));
    if (!['axentailabs.com', 'www.axentailabs.com'].includes(canonical.hostname) || normalize(canonical.pathname) !== pathname || canonical.search || canonical.hash) return null;
  } catch { return null; }
  const canonicalUrl = SITE_ORIGIN + pathname;
  let updated = head[0].replace(robots[0], changeAttribute(robots[0], 'content', indexable ? 'index, follow' : 'noindex, follow'))
    .replace(canonicals[0], changeAttribute(canonicals[0], 'href', canonicalUrl));
  const document = html.replace(head[0], updated);
  return document.replace(/(<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script\s*>)/gi, (match, open, body, close) => {
    try { return open + JSON.stringify(fixStructuredUrls(JSON.parse(body))).replaceAll('<', '\\u003c') + close; } catch { return match; }
  });
}
export default async function blogSeo(request, context) {
  const response = await context.next();
  const requestUrl = new URL(request.url);
  const path = normalize(requestUrl.pathname);
  // Only immutable deploy previews of the isolated staging project may exercise this path.
  const preview = context.site?.name === 'axentailabs-isolated-staging' && /^[a-z0-9-]+--axentailabs-isolated-staging\.netlify\.app$/.test(requestUrl.hostname);
  const unchanged = () => {
    if (!preview) return response;
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  };
  if (request.method !== 'GET' || (requestUrl.hostname !== 'www.axentailabs.com' && !preview) || (path !== '/blogs' && !/^\/blogs\/[a-z0-9-]+$/.test(path)) || response.status !== 200 || !response.headers.get('content-type')?.toLowerCase().includes('text/html') || (!preview && response.headers.has('x-robots-tag')) || /rel\s*=\s*["']?canonical/i.test(response.headers.get('link') || '')) return unchanged();
  const original = await response.clone().text();
  if (path !== '/blogs') {
    try {
      const listing = await getPublishedListing();
      if (!listing || !isListed(listing, path)) return unchanged();
    } catch { return unchanged(); }
  }
  const updated = transformPublishedHtml(original, path, !preview);
  if (!updated) return unchanged();
  const headers = new Headers(response.headers);
  if (preview) { headers.set('X-Robots-Tag', 'noindex, nofollow'); headers.set('X-Axent-Blog-SEO-Preview', 'eligible'); }
  // The modified body must not retain upstream validators or compression metadata.
  for (const name of ['content-length', 'content-encoding', 'etag', 'content-md5']) headers.delete(name);
  return new Response(updated, { status: response.status, statusText: response.statusText, headers });
}
