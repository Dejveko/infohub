import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

// Loads the full source list + the user's current selection, and exposes
// toggle/save helpers. Used by the Profile page.
export function usePreferences() {
  const [sources, setSources] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/news/sources'), api.get('/news/preferences')])
      .then(([srcs, prefs]) => {
        setSources(srcs.data.sources);
        setSelected(new Set(prefs.data.preferences.map(p => p.id)));
      })
      .finally(() => setLoading(false));
  }, []);

  const toggle = useCallback((id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      await api.put('/news/preferences', { sourceIds: [...selected] });
    } finally {
      setSaving(false);
    }
  }, [selected]);

  return { sources, selected, toggle, save, loading, saving };
}
