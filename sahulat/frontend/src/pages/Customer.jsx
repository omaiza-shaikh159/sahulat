import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api';
import { useAuth } from '../AuthContext.jsx';
import { useNotifications } from '../realtime.js';
import { useToast } from '../components/Toast.jsx';
import { Empty, Modal, Stars, StatusBadge, Tabs, errMsg, fmtDate, money, pop, stagger } from '../components/ui.jsx';

const STEPS = ['pending', 'accepted', 'in_progress', 'completed'];

function Progress({ status }) {
  if (status === 'cancelled') return null;
  const idx = STEPS.indexOf(status);
  return (
    <div className="progress">
      <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${(idx / (STEPS.length - 1)) * 100}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} />
      {STEPS.map((s, i) => (
        <motion.span key={s} className={`dotp ${i <= idx ? 'on' : ''}`} style={{ left: `${(i / (STEPS.length - 1)) * 100}%` }} animate={i === idx ? { scale: [1, 1.5, 1] } : {}} transition={{ repeat: Infinity, duration: 1.6 }} />
      ))}
    </div>
  );
}

function ReviewBox({ booking, onDone }) {
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const send = async () => {
    try { await api.post(`/bookings/${booking._id}/review`, { rating, review: review || undefined }); toast('Thanks for your review!', 'success'); onDone(); }
    catch (e) { toast(errMsg(e), 'error'); }
  };
  return (
    <div className="review">
      <Stars value={rating} onChange={setRating} />
      <input className="input" placeholder="Say something nice (optional)" value={review} onChange={(e) => setReview(e.target.value)} />
      <button className="btn btn-primary sm" disabled={!rating} onClick={send}>Submit</button>
    </div>
  );
}

export default function Customer() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('book');
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [cat, setCat] = useState('all');
  const [sel, setSel] = useState(null);
  const [form, setForm] = useState({ address: '', scheduledAt: '', notes: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [s, b] = await Promise.all([api.get('/services'), api.get('/bookings/mine')]);
    setServices(s.data); setBookings(b.data);
  }, []);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load]);
  useNotifications((items) => { toast(items[items.length - 1].message, 'info'); load().catch(() => {}); });

  const book = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await api.post('/bookings', { serviceId: sel._id, address: form.address, scheduledAt: new Date(form.scheduledAt).toISOString(), notes: form.notes || undefined });
      toast('Booking placed! Nearby providers are being notified.', 'success');
      setSel(null); setForm({ address: '', scheduledAt: '', notes: '' }); setTab('bookings'); await load();
    } catch (err) { toast(errMsg(err), 'error'); }
    setBusy(false);
  };

  const cancel = async (id) => {
    try { await api.patch(`/bookings/${id}/cancel`); toast('Booking cancelled', 'success'); load(); }
    catch (e) { toast(errMsg(e), 'error'); }
  };

  const shown = services.filter((s) => cat === 'all' || s.category === cat);
  const active = bookings.filter((b) => ['pending', 'accepted', 'in_progress'].includes(b.status)).length;

  return (
    <div className="dash">
      <motion.div className="dash-head" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
        <div><h1>Hi {user.name.split(' ')[0]} 👋</h1><p className="muted">What do you need help with today?</p></div>
        <div className="mini glass"><b>{active}</b><span>active bookings</span></div>
      </motion.div>

      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'book', label: '🛎️ Book a service' }, { id: 'bookings', label: `📋 My bookings (${bookings.length})` }]} />

      <AnimatePresence mode="wait">
        {tab === 'book' ? (
          <motion.div key="book" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <div className="chips">
              {[['all', 'All'], ['home', '🏠 Home'], ['health', '🩺 Health']].map(([c, l]) => (
                <motion.button whileTap={{ scale: 0.92 }} key={c} className={`chipbtn ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{l}</motion.button>
              ))}
            </div>
            <motion.div className="grid" variants={stagger} initial="hidden" animate="show" key={cat}>
              {shown.map((s) => (
                <motion.div key={s._id} variants={pop} whileHover={{ y: -8, scale: 1.03 }} className="card glass svc">
                  <div className="svc-icon">{s.icon}</div>
                  <h3>{s.name}</h3><p>{s.description}</p>
                  <div className="svc-foot"><b>{money(s.price)}</b>
                    <motion.button whileTap={{ scale: 0.92 }} className="btn btn-primary sm" onClick={() => setSel(s)}>Book now</motion.button></div>
                </motion.div>
              ))}
            </motion.div>
            {!shown.length && <Empty icon="🔍" text="No services available yet." />}
          </motion.div>
        ) : (
          <motion.div key="bookings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            {!bookings.length && <Empty icon="🗓️" text="No bookings yet. Book your first service!" />}
            <motion.div className="list" variants={stagger} initial="hidden" animate="show">
              {bookings.map((b) => (
                <motion.div layout key={b._id} variants={pop} className="card glass booking">
                  <div className="b-top"><div><h3>{b.serviceName}</h3><p className="muted">{fmtDate(b.scheduledAt)} · {b.address}</p></div><StatusBadge s={b.status} /></div>
                  <Progress status={b.status} />
                  <div className="b-foot">
                    <span>{money(b.price)}{b.provider && <> · Provider: <b>{b.provider.name}</b></>}</span>
                    {['pending', 'accepted'].includes(b.status) && <button className="btn btn-danger sm" onClick={() => cancel(b._id)}>Cancel</button>}
                  </div>
                  {b.status === 'completed' && (b.rating ? <div className="review"><Stars value={b.rating} /> <span className="muted">{b.review}</span></div> : <ReviewBox booking={b} onDone={load} />)}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? `${sel.icon} Book ${sel.name}` : ''}>
        <form onSubmit={book} className="form">
          <label>Address<input className="input" required minLength={5} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="House, street, area" /></label>
          <label>Date & time<input className="input" type="datetime-local" required value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} /></label>
          <label>Notes<textarea className="input" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Anything the provider should know?" /></label>
          <div className="b-foot"><b>{sel && money(sel.price)}</b><motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary" disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</motion.button></div>
        </form>
      </Modal>
    </div>
  );
}
