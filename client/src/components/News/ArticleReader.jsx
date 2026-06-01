import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return ''; }
};

const readingTime = (chars) => {
  if (!chars) return null;
  const mins = Math.max(1, Math.round(chars / 5 / 200)); // ~200 wpm
  return `${mins} min read`;
};

// Full-screen reader that scrapes and shows an article inside InfoHub.
export default function ArticleReader({ article, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setData(null);

    api.get('/news/article', { params: { url: article.url } })
      .then(({ data }) => { if (active) setData(data.article); })
      .catch(err => {
        if (active) setError(err.response?.data?.error || 'Could not load this article.');
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [article.url]);

  // Lock background scroll + close on Escape.
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const published = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div className="reader-overlay" onClick={onClose}>
      <article className="reader-panel" onClick={e => e.stopPropagation()}>
        <button className="reader-close" onClick={onClose} aria-label="Close reader">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>

        <div className="reader-scroll">
          <header className="reader-header">
            <div className="reader-meta">
              <span className="source-tag">{article.source}</span>
              {article.category && <span className="category-tag">{article.category}</span>}
              {data?.length && <span className="reader-time">{readingTime(data.length)}</span>}
            </div>
            <h1 className="reader-title">{data?.title || article.title}</h1>
            <div className="reader-subline">
              {data?.byline && <span>{data.byline}</span>}
              {published && <time>{published}</time>}
            </div>
          </header>

          {loading && (
            <div className="reader-loading">
              <span className="spinner" />
              <p>Fetching the full story…</p>
            </div>
          )}

          {error && !loading && (
            <div className="reader-fallback">
              <p>{error}</p>
              <p className="reader-fallback-sub">You can still read it at the source.</p>
            </div>
          )}

          {data && !loading && (
            <div
              className="reader-content"
              dangerouslySetInnerHTML={{ __html: data.content }}
            />
          )}
        </div>

        <footer className="reader-footer">
          <span className="reader-footer-src">
            Source: <strong>{article.source}</strong> · {hostOf(article.url)}
          </span>
          <a href={article.url} target="_blank" rel="noopener noreferrer" className="reader-original">
            Read the original →
          </a>
        </footer>
      </article>
    </div>
  );
}
