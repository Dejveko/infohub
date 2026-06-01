import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../hooks/usePreferences';

const hostOf = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return ''; }
};

export default function Profile() {
  const { user } = useAuth();
  const { sources, selected, toggle, save, loading, saving } = usePreferences();
  const [saveMsg, setSaveMsg] = useState('');

  const handleSave = async () => {
    await save();
    setSaveMsg('Preferences saved');
    setTimeout(() => setSaveMsg(''), 2500);
  };

  const byCategory = sources.reduce((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s);
    return acc;
  }, {});

  const initial = user?.username?.[0]?.toUpperCase() || '?';
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : null;
  const categoryCount = new Set(sources.map(s => s.category)).size;

  return (
    <main className="profile-page">
      <header className="profile-hero">
        <div className="profile-avatar">{initial}</div>
        <div className="profile-id">
          <h1>{user?.username}</h1>
          <p>{user?.email}</p>
          {memberSince && <span className="profile-since">Member since {memberSince}</span>}
        </div>
      </header>

      <div className="profile-stats">
        <div className="profile-stat" style={{ '--reveal-delay': '0ms' }}>
          <div className="num">{selected.size}</div>
          <div className="lbl">Sources followed</div>
        </div>
        <div className="profile-stat" style={{ animationDelay: '60ms' }}>
          <div className="num">{sources.length}</div>
          <div className="lbl">Available sources</div>
        </div>
        <div className="profile-stat" style={{ animationDelay: '120ms' }}>
          <div className="num">{categoryCount || '—'}</div>
          <div className="lbl">Categories</div>
        </div>
      </div>

      <section className="profile-section">
        <div className="section-head">
          <div>
            <h2>News Preferences</h2>
            <p className="section-desc">
              Pick the sources you want in your feed. {selected.size} selected.
            </p>
          </div>
          <div className="save-area">
            {saveMsg && <span className="save-msg">✓ {saveMsg}</span>}
            <button onClick={handleSave} disabled={saving || loading} className="btn-save-lg">
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>

        {loading ? (
          <p className="status-msg">Loading sources…</p>
        ) : (
          Object.entries(byCategory).map(([cat, items]) => (
            <div key={cat} className="pref-group">
              <h3 className="pref-cat">{cat}</h3>
              <div className="pref-grid">
                {items.map(s => {
                  const on = selected.has(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      className={`pref-card ${on ? 'on' : ''}`}
                      onClick={() => toggle(s.id)}
                      aria-pressed={on}
                    >
                      <span className="pref-card-info">
                        <span className="pref-name">{s.name}</span>
                        <span className="pref-host">{hostOf(s.url)}</span>
                      </span>
                      <span className={`switch ${on ? 'on' : ''}`}>
                        <span className="knob" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
