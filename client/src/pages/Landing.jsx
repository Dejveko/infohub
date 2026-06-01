import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReveal } from '../hooks/useReveal';

const features = [
  {
    icon: '⚡',
    title: 'Live Updates',
    desc: 'Articles refresh every 5 minutes from 8+ global RSS feeds. Never miss a breaking story.'
  },
  {
    icon: '🎯',
    title: 'Your Feed, Your Rules',
    desc: 'Pick exactly which sources appear on your homepage. No algorithm, no guessing — full control.'
  },
  {
    icon: '🔒',
    title: 'Private by Design',
    desc: 'Passwords are hashed with bcrypt. Your preferences are yours. We collect nothing we don\'t need.'
  },
  {
    icon: '🌍',
    title: 'Worldwide Sources',
    desc: 'BBC, Reuters, TechCrunch, The Verge, AP, NASA, ESPN, Hacker News — and more coming.'
  }
];

const sources = [
  { name: 'BBC News',     cat: 'General',    color: '#bb1919' },
  { name: 'Reuters',      cat: 'General',    color: '#ff8000' },
  { name: 'TechCrunch',   cat: 'Technology', color: '#0a8f08' },
  { name: 'The Verge',    cat: 'Technology', color: '#fa4522' },
  { name: 'Hacker News',  cat: 'Technology', color: '#ff6600' },
  { name: 'AP News',      cat: 'General',    color: '#c8102e' },
  { name: 'NASA',         cat: 'Science',    color: '#0b3d91' },
  { name: 'ESPN',         cat: 'Sports',     color: '#d00027' },
];

const stats = [
  { value: '8+',   label: 'Live sources' },
  { value: '5min', label: 'Refresh rate' },
  { value: '100%', label: 'Free forever' },
];

export default function Landing() {
  const { user } = useAuth();
  useReveal();

  return (
    <div className="landing">
      {/* Hero */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge"><span className="pulse" />Now in beta</div>
          <h1 className="hero-headline">
            Stay ahead of<br />
            <span className="hero-gradient">every story.</span>
          </h1>
          <p className="hero-sub">
            InfoHub pulls live news from the world's top sources into one clean, personalised feed —
            filtered to exactly what you care about.
          </p>
          <div className="hero-cta">
            {user ? (
              <Link to="/feed" className="cta-primary">Go to your feed →</Link>
            ) : (
              <>
                <Link to="/register" className="cta-primary">Get started free</Link>
                <Link to="/login" className="cta-secondary">Sign in</Link>
              </>
            )}
          </div>
          <div className="hero-stats">
            {stats.map(s => (
              <div key={s.label} className="stat">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-glow" />
      </section>

      {/* Features */}
      <section className="section features-section">
        <div className="section-inner">
          <p className="section-eyebrow" data-reveal>Why InfoHub</p>
          <h2 className="section-title" data-reveal style={{ '--reveal-delay': '60ms' }}>
            Built for people who actually read the news
          </h2>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={f.title} className="feature-card" data-reveal style={{ '--reveal-delay': `${i * 80}ms` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sources */}
      <section className="section sources-section">
        <div className="section-inner">
          <p className="section-eyebrow" data-reveal>Sources</p>
          <h2 className="section-title" data-reveal style={{ '--reveal-delay': '60ms' }}>
            8 trusted outlets, more on the way
          </h2>
          <div className="sources-grid">
            {sources.map((s, i) => (
              <div key={s.name} className="source-card" data-reveal style={{ '--reveal-delay': `${i * 50}ms`, color: s.color }}>
                <div className="source-dot" style={{ background: s.color }} />
                <div>
                  <p className="source-name">{s.name}</p>
                  <p className="source-cat">{s.cat}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="cta-banner">
        <div className="section-inner cta-banner-inner" data-reveal>
          <h2>Ready to build your feed?</h2>
          <p>Free to use. No credit card. Takes 30 seconds.</p>
          {user ? (
            <Link to="/feed" className="cta-primary">Open my feed →</Link>
          ) : (
            <Link to="/register" className="cta-primary">Create free account</Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>InfoHub &copy; {new Date().getFullYear()} &mdash; Built with Node.js, React &amp; MySQL</p>
      </footer>
    </div>
  );
}
