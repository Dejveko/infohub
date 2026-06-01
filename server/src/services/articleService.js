const { JSDOM } = require('jsdom');
const { Readability } = require('@mozilla/readability');
const createDOMPurify = require('dompurify');

const cache = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const MAX_HTML_BYTES = 3 * 1024 * 1024; // 3MB ceiling on fetched pages
const FETCH_TIMEOUT_MS = 9000;

// Tags/attributes we allow through after extraction. Readability already strips
// scripts, but we run DOMPurify as a hard second line of defence before this
// HTML is rendered with dangerouslySetInnerHTML on the client.
const SANITIZE_CONFIG = {
  ALLOWED_TAGS: [
    'p', 'br', 'b', 'strong', 'i', 'em', 'u', 'a', 'blockquote', 'q',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'figure',
    'figcaption', 'img', 'pre', 'code', 'hr', 'span', 'div', 'time'
  ],
  ALLOWED_ATTR: ['href', 'src', 'srcset', 'alt', 'title', 'target', 'rel'],
  ALLOW_DATA_ATTR: false
};

const hostnameOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); }
  catch { return null; }
};

// Build a DOMPurify instance bound to a throwaway jsdom window.
const purifyWindow = new JSDOM('').window;
const DOMPurify = createDOMPurify(purifyWindow);

// Force every surviving link/image to be safe & open externally.
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('href')) {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer nofollow');
  }
  if (node.tagName === 'IMG') {
    node.setAttribute('loading', 'lazy');
  }
});

const fetchHtml = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        // Some outlets block requests without a normal UA.
        'User-Agent': 'Mozilla/5.0 (compatible; InfoHubReader/1.0)',
        'Accept': 'text/html,application/xhtml+xml'
      }
    });
    if (!res.ok) throw new Error(`upstream responded ${res.status}`);

    const type = res.headers.get('content-type') || '';
    if (!type.includes('html')) throw new Error('not an HTML document');

    // Guard against absurdly large pages.
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > MAX_HTML_BYTES) {
        controller.abort();
        throw new Error('document too large');
      }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally {
    clearTimeout(timer);
  }
};

// Pick the largest candidate from a srcset string ("url 320w, url2 640w").
const largestFromSrcset = (srcset) => {
  const candidates = srcset.split(',')
    .map(part => {
      const [u, size] = part.trim().split(/\s+/);
      return { u, w: parseInt(size) || 0 };
    })
    .filter(c => c.u);
  if (!candidates.length) return null;
  return candidates.sort((a, b) => b.w - a.w)[0].u;
};

// Resolve relative image/link URLs against the article so they render in-app,
// and un-lazy images (news sites stash the real source in srcset/data-* attrs).
const absolutise = (html, baseUrl) => {
  try {
    const dom = new JSDOM(html, { url: baseUrl });
    const { document } = dom.window;

    document.querySelectorAll('img').forEach(img => {
      const real =
        img.getAttribute('data-src') ||
        largestFromSrcset(img.getAttribute('data-srcset') || img.getAttribute('srcset') || '') ||
        img.getAttribute('src');
      if (real) {
        try { img.setAttribute('src', new URL(real, baseUrl).href); }
        catch { img.removeAttribute('src'); }
      }
      img.removeAttribute('srcset');
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    });

    document.querySelectorAll('a[href]').forEach(a => {
      a.setAttribute('href', a.href);
    });
    return document.body.innerHTML;
  } catch {
    return html;
  }
};

/**
 * Fetch a URL, extract the readable article body, and return sanitized HTML.
 * `allowedHosts` is the set of hostnames belonging to known active sources —
 * the URL must match one of them (SSRF protection).
 */
const extractArticle = async (url, allowedHosts) => {
  const host = hostnameOf(url);
  if (!host) throw Object.assign(new Error('Invalid URL.'), { status: 400 });

  const parsed = new URL(url);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error('Unsupported URL scheme.'), { status: 400 });
  }
  if (!allowedHosts.has(host)) {
    throw Object.assign(new Error('That source is not allowed.'), { status: 403 });
  }

  const cached = cache.get(url);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.article;

  const html = await fetchHtml(url);
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const parsedArticle = reader.parse();

  if (!parsedArticle || !parsedArticle.content) {
    throw Object.assign(new Error('Could not extract article content.'), { status: 422 });
  }

  const safeHtml = DOMPurify.sanitize(
    absolutise(parsedArticle.content, url),
    SANITIZE_CONFIG
  );

  const article = {
    title: parsedArticle.title || null,
    byline: parsedArticle.byline || null,
    siteName: parsedArticle.siteName || host,
    excerpt: parsedArticle.excerpt || null,
    length: parsedArticle.length || null,
    content: safeHtml,
    url
  };

  cache.set(url, { article, ts: Date.now() });
  return article;
};

module.exports = { extractArticle };
