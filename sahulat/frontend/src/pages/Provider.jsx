import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api';
import { useAuth } from '../AuthContext.jsx';
import { useNotifications } from '../realtime.js';
import { useToast } from '../components/Toast.jsx';
import { Counter, Empty, StatusBadge, Tabs, errMsg, fmtDate, money, pop, stagger } from '../components/ui.jsx';

export default function Provider() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('available');
  const [available, setAvailable] = useState([]);
  const [mine, setMine] = useState([]);
  const approved = user.status === 'active';
  const seen = useRef(null);

  const load = useCallback(async () => {
    if (!approved) return;
    const [a, m] = await Promise.all([api.get('/provider/jobs/available'), api.get('/provider/jobs/mine')]);
    // toast when a brand new job shows up in my categories
    if (seen.current && a.data.some((j) => !seen.current.has(j._id))) toast('🆕 New job available near you!', 'info');
    seen.current = new Set(a.data.map((j) => j._id));
    setAvailable(a.data); setMine(m.data);
  }, [approved]);

  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load]);
  // account changes (approval / suspension) and customer actions (cancellations)
  useNotifications((items) => { toast(items[items.length - 1].message, 'info'); refresh().catch(() => {}); load().catch(() => {}); });
  // poll for new jobs every few seconds
  useEffect(() => {
    if (!approved) return;
    const t = setInterval(() => load().catch(() => {}), 6000);
    return () => clearInterval(t);
  }, [load, approved]);

  const act = async (fn, okMsg) => {
    try { await fn(); toast(okMsg, 'success'); await load(); setTab(tab); }
    catch (e) { toast(errMsg(e), 'error'); load().catch(() => {}); }
  };
  const accept = (id) => act(() => api.patch(`/provider/jobs/${id}/accept`), 'Job accepted! Check "My jobs".');
  const setStatus = (id, status) => act(() => api.patch(`/provider/jobs/${id}/status`, { status }), `Marked as ${status.replace('_', ' ')}`);

  const done = mine.filter((j) => j.status === 'completed');
  const activeJobs = mine.filter((j) => ['accepted', 'in_progress'].includes(j.status));
  const earnings = done.reduce((s, j) => s + j.price, 0);

  if (false) {
    return (
      <div className="dash">
        <motion.div className="card glass pending-box" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <motion.div className="big" animate={{ rotate: [0, 180, 180, 360] }} transition={{ repeat: Infinity, duration: 4 }}>⏳</motion.div>
          <h2>{user.status === 'suspended' ? 'Account suspended' : 'Awaiting admin approval'}</h2>
          <p className="muted">Thanks for joining, {user.name.split(' ')[0]}! You'll see jobs here as soon as an admin approves your profile. This page updates automatically.</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="dash">
      <motion.div className="dash-head" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
        <div><h1>Provider dashboard 🛠️</h1><p className="muted">Skills: {user.categories.join(' · ')}</p></div>
      </motion.div>
      <motion.div className="statrow" variants={stagger} initial="hidden" animate="show">
        {[['Open jobs', available.length, ''], ['Active jobs', activeJobs.length, ''], ['Completed', done.length, ''], ['Earnings', earnings, 'Rs ']].map(([l, n, p]) => (
          <motion.div variants={pop} className="mini glass" key={l} whileHover={{ y: -5 }}><b><Counter to={n} prefix={p} /></b><span>{l}</span></motion.div>
        ))}
      </motion.div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'available', label: `🔔 Available (${available.length})` }, { id: 'mine', label: `💼 My jobs (${mine.length})` }]} />

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {tab === 'available' ? (
            <>
              {!available.length && <Empty icon="📭" text="No open jobs right now. New ones appear here instantly." />}
              <motion.div className="list" variants={stagger} initial="hidden" animate="show">
                {available.map((j) => (
                  <motion.div key={j._id} variants={pop} layout className="card glass booking">
                    <div className="b-top"><div><h3>{j.serviceName}</h3><p className="muted">{fmtDate(j.scheduledAt)} · {j.address}</p>{j.notes && <p className="note">“{j.notes}”</p>}</div><b className="price">{money(j.price)}</b></div>
                    <div className="b-foot"><span className="muted">Customer: {j.customer?.name}</span><motion.button whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.05 }} className="btn btn-primary sm" onClick={() => accept(j._id)}>Accept job</motion.button></div>
                  </motion.div>
                ))}
              </motion.div>
            </>
          ) : (
            <>
              {!mine.length && <Empty icon="💼" text="You haven't accepted any jobs yet." />}
              <motion.div className="list" variants={stagger} initial="hidden" animate="show">
                {mine.map((j) => (
                  <motion.div key={j._id} variants={pop} layout className="card glass booking">
                    <div className="b-top"><div><h3>{j.serviceName}</h3><p className="muted">{fmtDate(j.scheduledAt)} · {j.address}</p>{j.notes && <p className="note">“{j.notes}”</p>}</div><StatusBadge s={j.status} /></div>
                    <div className="b-foot">
                      <span className="muted">{j.customer?.name} · {j.customer?.phone || 'no phone'} · <b>{money(j.price)}</b></span>
                      {j.status === 'accepted' && <button className="btn btn-primary sm" onClick={() => setStatus(j._id, 'in_progress')}>Start job</button>}
                      {j.status === 'in_progress' && <button className="btn btn-success sm" onClick={() => setStatus(j._id, 'completed')}>Mark completed</button>}
                    </div>
                    {j.rating && <div className="review"><span className="muted">Customer rating:</span> <b>{'★'.repeat(j.rating)}</b></div>}
                  </motion.div>
                ))}
              </motion.div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
