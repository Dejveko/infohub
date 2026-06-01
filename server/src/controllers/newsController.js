const pool = require('../config/database');
const newsService = require('../services/newsService');
const articleService = require('../services/articleService');

const getSources = async (req, res) => {
  try {
    const [sources] = await pool.query(
      'SELECT id, name, url, category FROM news_sources WHERE is_active = TRUE ORDER BY category, name'
    );
    res.json({ sources });
  } catch (err) {
    console.error('getSources:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const getUserPreferences = async (req, res) => {
  try {
    const [prefs] = await pool.query(
      `SELECT ns.id, ns.name, ns.url, ns.category
       FROM user_preferences up
       JOIN news_sources ns ON up.source_id = ns.id
       WHERE up.user_id = ? AND ns.is_active = TRUE`,
      [req.user.id]
    );
    res.json({ preferences: prefs });
  } catch (err) {
    console.error('getUserPreferences:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

const updateUserPreferences = async (req, res) => {
  const { sourceIds } = req.body;
  if (!Array.isArray(sourceIds)) {
    return res.status(400).json({ error: 'sourceIds must be an array.' });
  }

  // Only keep positive integers to prevent any injection surface
  const safeIds = [...new Set(sourceIds.filter(id => Number.isInteger(id) && id > 0))];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let verifiedIds = [];
    if (safeIds.length > 0) {
      const placeholders = safeIds.map(() => '?').join(',');
      const [rows] = await conn.query(
        `SELECT id FROM news_sources WHERE id IN (${placeholders}) AND is_active = TRUE`,
        safeIds
      );
      verifiedIds = rows.map(r => r.id);
    }

    await conn.query('DELETE FROM user_preferences WHERE user_id = ?', [req.user.id]);

    if (verifiedIds.length > 0) {
      const values = verifiedIds.map(sid => [req.user.id, sid]);
      await conn.query('INSERT INTO user_preferences (user_id, source_id) VALUES ?', [values]);
    }

    await conn.commit();
    res.json({ message: 'Preferences updated.', count: verifiedIds.length });
  } catch (err) {
    await conn.rollback();
    console.error('updateUserPreferences:', err);
    res.status(500).json({ error: 'Internal server error.' });
  } finally {
    conn.release();
  }
};

const getFeed = async (req, res) => {
  try {
    let sources;

    const [prefs] = await pool.query(
      `SELECT ns.id, ns.name, ns.rss_url, ns.category
       FROM user_preferences up
       JOIN news_sources ns ON up.source_id = ns.id
       WHERE up.user_id = ? AND ns.is_active = TRUE`,
      [req.user.id]
    );

    if (prefs.length > 0) {
      sources = prefs;
    } else {
      // Fall back to a default selection when user has no preferences set
      const [defaults] = await pool.query(
        'SELECT id, name, rss_url, category FROM news_sources WHERE is_active = TRUE ORDER BY id LIMIT 5'
      );
      sources = defaults;
    }

    const articles = await newsService.fetchFromSources(sources);
    res.json({ articles });
  } catch (err) {
    console.error('getFeed:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

// Browse everything — pulls from every active source, ignores preferences
const getExplore = async (req, res) => {
  try {
    const [sources] = await pool.query(
      'SELECT id, name, rss_url, category FROM news_sources WHERE is_active = TRUE'
    );
    const articles = await newsService.fetchFromSources(sources);
    res.json({ articles });
  } catch (err) {
    console.error('getExplore:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

// Fetch & extract the full readable body of an article so it can be read
// inside InfoHub instead of bouncing the user out to the source site.
const getArticle = async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'A url query parameter is required.' });
  }

  try {
    // Only allow URLs that belong to one of our active sources (SSRF guard).
    const [rows] = await pool.query(
      'SELECT url FROM news_sources WHERE is_active = TRUE'
    );
    const allowedHosts = new Set(
      rows
        .map(r => { try { return new URL(r.url).hostname.replace(/^www\./, '').toLowerCase(); } catch { return null; } })
        .filter(Boolean)
    );

    const article = await articleService.extractArticle(url, allowedHosts);
    res.json({ article });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    console.error('getArticle:', err.message);
    res.status(502).json({ error: 'Could not load this article right now.' });
  }
};

module.exports = { getSources, getUserPreferences, updateUserPreferences, getFeed, getExplore, getArticle };
