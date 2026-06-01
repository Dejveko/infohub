import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import ArticleReader from './ArticleReader';

export default function NewsFeed({ endpoint = '/news/feed', emptyMsg }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [reading, setReading] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    api.get(endpoint)
      .then(({ data }) => setArticles(data.articles))
      .catch(() => setError('Failed to load news. Check your connection.'))
      .finally(() => setLoading(false));
  }, [endpoint]);

  const categories = useMemo(() => {
    return ['all', ...new Set(articles.map(a => a.category))];
  }, [articles]);

  const filtered = activeCat === 'all'
    ? articles
    : articles.filter(a => a.category === activeCat);

  if (loading) {
    return (
      <div className="feed-skeleton">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-line short" />
            <div className="skeleton-line title" />
            <div className="skeleton-line" />
            <div className="skeleton-line" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <p className="error">{error}</p>;
  if (articles.length === 0) {
    return (
      <p className="status-msg">
        {emptyMsg || 'No articles yet.'}{' '}
        <Link to="/profile" className="inline-link">Manage sources →</Link>
      </p>
    );
  }

  return (
    <>
      {categories.length > 2 && (
        <div className="cat-tabs">
          {categories.map(c => (
            <button
              key={c}
              className={`cat-tab ${activeCat === c ? 'active' : ''}`}
              onClick={() => setActiveCat(c)}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
      )}

      <div className="news-feed">
        {filtered.map((a, i) => (
          <article
            key={a.id}
            className="news-card"
            style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
            onClick={() => setReading(a)}
            role="button"
            tabIndex={0}
            onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setReading(a))}
          >
            {a.imageUrl && (
              <div className="news-thumb">
                <img src={a.imageUrl} alt="" loading="lazy" />
              </div>
            )}
            <div className="news-body">
              <div className="card-meta">
                <span className="source-tag">{a.source}</span>
                <span className="category-tag">{a.category}</span>
              </div>
              <h3>{a.title}</h3>
              {a.description && (
                <p>{a.description.slice(0, 200)}{a.description.length > 200 ? '…' : ''}</p>
              )}
              <div className="card-foot">
                <time dateTime={a.publishedAt}>
                  {new Date(a.publishedAt).toLocaleDateString(undefined, {
                    month: 'short', day: 'numeric', year: 'numeric'
                  })}
                </time>
                <span className="card-read">Read here →</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {reading && <ArticleReader article={reading} onClose={() => setReading(null)} />}
    </>
  );
}
