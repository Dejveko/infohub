const Parser = require('rss-parser');
const parser = new Parser({ timeout: 8000 });

const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const fetchFeed = async (source) => {
  const cached = cache.get(source.rss_url);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.articles;

  try {
    const feed = await parser.parseURL(source.rss_url);
    const articles = feed.items.slice(0, 20).map(item => ({
      id: item.guid || item.link,
      title: item.title || 'Untitled',
      description: item.contentSnippet || item.summary || '',
      url: item.link,
      publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
      source: source.name,
      category: source.category,
      imageUrl: item.enclosure?.url || null
    }));

    cache.set(source.rss_url, { articles, ts: Date.now() });
    return articles;
  } catch (err) {
    console.error(`RSS fetch failed for ${source.name}:`, err.message);
    return [];
  }
};

const fetchFromSources = async (sources) => {
  const results = await Promise.allSettled(sources.map(fetchFeed));
  return results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
};

module.exports = { fetchFromSources };
