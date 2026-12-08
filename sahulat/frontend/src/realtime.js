import { useEffect, useRef } from 'react';
import api from './api';

// Near-real-time updates without WebSockets (works on Vercel serverless).
// Polls the backend every few seconds; calls cb(items) when NEW notifications arrive for this user.
export function useNotifications(cb, ms = 5000) {
  const saved = useRef(cb);
  saved.current = cb;
  useEffect(() => {
    let since = null;
    let stopped = false;
    const tick = async () => {
      try {
        const { data } = await api.get('/notifications', { params: since ? { since } : {} });
        if (stopped) return;
        if (since && data.items.length) saved.current(data.items);
        since = data.now;
      } catch { /* ignore temporary network errors */ }
    };
    tick();
    const t = setInterval(tick, ms);
    return () => { stopped = true; clearInterval(t); };
  }, [ms]);
}
