import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api';
import { useToast } from '../components/Toast.jsx';
import { Counter, Empty, StatusBadge, Tabs, errMsg, fmtDate, money, pop, stagger } from '../components/ui.jsx';

const COLORS = { pending: '#38bdf8', accepted: '#60a5fa', in_progress: '#3b82f6', completed: '#22c55e', cancelled: '#ef4444' };

export default function Admin() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [sf, setSf] = useState({ name: '', category: 'home', price: '', icon: '🛠️', description: '' });

  const load = useCallback(async () => {
    const [s, u, sv, b] = await Promise.all([api.get('/admin/stats'), api.get('/admin/users'), api.get('/admin/services'), api.get('/admin/bookings')]);
    setStats(s.data); setUsers(u.data); setServices(sv.data); setBookings(b.data);
  }, []);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load]);

  const run = async (fn, msg) => {
    try { await fn(); toast(msg, 'success'); await load(); } catch (e) { toast(errMsg(e), 'error'); }
  };
  const setUserStatus = (id, status) => run(() => api.patch(`/admin/users/${id}/status`, { status }), `User is now ${status}`);
  const addService = (e) => {
    e.preventDefault();
    run(async () => { await api.post('/admin/services', { ...sf, price: Number(sf.price) }); setSf({ name: '', category: 'home', price: '', icon: '🛠️', description: '' }); }, 'Service added');
  };
  const maxStatus = Math.max(1, ...Object.values(stats?.byStatus || {}));
  const shownUsers = users.filter((u) => !roleFilter || u.role === roleFilter);

  return (
    <div className="dash">
      <motion.div className="dash-head" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
        <div><h1>Admin control center 🛡️</h1><p className="muted">Run the marketplace</p></div>
        {!!stats?.pendingProviders && <motion.div className="mini glass alert" animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.6 }}><b>{stats.pendingProviders}</b><span>providers waiting</span></motion.div>}
      </motion.div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'overview', label: '📊 Overview' }, { id: 'users', label: '👥 Users' }, { id: 'services', label: '🧰 Services' }, { id: 'bookings', label: '📦 Bookings' }]} />

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {tab === 'overview' && stats && (
            <>
              <motion.div className="statrow" variants={stagger} initial="hidden" animate="show">
                {[['Customers', stats.customers, ''], ['Active providers', stats.providers, ''], ['Bookings', stats.bookings, ''], ['Revenue', stats.revenue, 'Rs ']].map(([l, n, p]) => (
                  <motion.div variants={pop} whileHover={{ y: -5 }} className="mini glass" key={l}><b><Counter to={n} prefix={p} /></b><span>{l}</span></motion.div>
                ))}
              </motion.div>
              <div className="card glass chart">
                <h3>Bookings by status</h3>
                {Object.keys(COLORS).map((k) => (
                  <div className="bar-row" key={k}>
                    <span className="bar-l">{k.replace('_', ' ')}</span>
                    <div className="bar-track"><motion.div className="bar" style={{ background: COLORS[k] }} initial={{ width: 0 }} animate={{ width: `${((stats.byStatus[k] || 0) / maxStatus) * 100}%` }} transition={{ duration: 1, ease: 'easeOut' }} /></div>
                    <b>{stats.byStatus[k] || 0}</b>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'users' && (
            <div className="card glass">
              <div className="chips">{[['', 'All'], ['customer', 'Customers'], ['provider', 'Providers'], ['admin', 'Admins']].map(([r, l]) => <button key={r} className={`chipbtn ${roleFilter === r ? 'on' : ''}`} onClick={() => setRoleFilter(r)}>{l}</button>)}</div>
              <div className="table-wrap"><table>
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {shownUsers.map((u) => (
                    <motion.tr layout key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <td>{u.name}<br /><small className="muted">{u.categories?.join(', ')}</small></td><td>{u.email}</td><td>{u.role}</td><td><StatusBadge s={u.status} /></td>
                      <td className="acts">
                        {u.role !== 'admin' && u.status !== 'active' && <button className="btn btn-success sm" onClick={() => setUserStatus(u._id, 'active')}>{u.status === 'pending' ? 'Approve' : 'Activate'}</button>}
                        {u.role !== 'admin' && u.status !== 'suspended' && <button className="btn btn-danger sm" onClick={() => setUserStatus(u._id, 'suspended')}>Suspend</button>}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table></div>
              {!shownUsers.length && <Empty icon="👥" text="No users" />}
            </div>
          )}

          {tab === 'services' && (
            <>
              <form className="card glass form inline" onSubmit={addService}>
                <input className="input" placeholder="Service name" required value={sf.name} onChange={(e) => setSf({ ...sf, name: e.target.value })} />
                <select className="input" value={sf.category} onChange={(e) => setSf({ ...sf, category: e.target.value })}><option value="home">Home</option><option value="health">Health</option></select>
                <input className="input" type="number" min="0" placeholder="Price" required value={sf.price} onChange={(e) => setSf({ ...sf, price: e.target.value })} />
                <input className="input" style={{ maxWidth: 80 }} value={sf.icon} onChange={(e) => setSf({ ...sf, icon: e.target.value })} />
                <input className="input" placeholder="Short description" value={sf.description} onChange={(e) => setSf({ ...sf, description: e.target.value })} />
                <motion.button whileTap={{ scale: 0.94 }} className="btn btn-primary">Add</motion.button>
              </form>
              <motion.div className="grid" variants={stagger} initial="hidden" animate="show">
                {services.map((s) => (
                  <motion.div variants={pop} layout key={s._id} className={`card glass svc ${s.active ? '' : 'off'}`}>
                    <div className="svc-icon">{s.icon}</div><h3>{s.name}</h3><p>{s.description}</p>
                    <div className="svc-foot"><b>{money(s.price)}</b>
                      <button className={`btn sm ${s.active ? 'btn-ghost' : 'btn-success'}`} onClick={() => run(() => api.patch(`/admin/services/${s._id}`, { active: !s.active }), s.active ? 'Service hidden' : 'Service live')}>{s.active ? 'Hide' : 'Show'}</button></div>
                  </motion.div>
                ))}
              </motion.div>
            </>
          )}

          {tab === 'bookings' && (
            <div className="card glass">
              <div className="table-wrap"><table>
                <thead><tr><th>Service</th><th>Customer</th><th>Provider</th><th>When</th><th>Price</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {bookings.map((b) => (
                    <motion.tr layout key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <td>{b.serviceName}</td><td>{b.customer?.name}</td><td>{b.provider?.name || '—'}</td><td>{fmtDate(b.scheduledAt)}</td><td>{money(b.price)}</td><td><StatusBadge s={b.status} /></td>
                      <td>{['pending', 'accepted', 'in_progress'].includes(b.status) && <button className="btn btn-danger sm" onClick={() => run(() => api.patch(`/admin/bookings/${b._id}/cancel`), 'Booking cancelled')}>Cancel</button>}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table></div>
              {!bookings.length && <Empty icon="📦" text="No bookings yet" />}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
