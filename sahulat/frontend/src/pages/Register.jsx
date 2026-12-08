import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../AuthContext.jsx';
import { errMsg } from '../components/ui.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [role, setRole] = useState('customer');
  const [cats, setCats] = useState([]);
  const [f, setF] = useState({ name: '', phone: '', city: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (c) => setCats((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c]));

  const submit = async (e) => {
    e.preventDefault();
    if (role === 'provider' && !cats.length) return setError('Choose at least one service category');
    setBusy(true); setError('');
    try {
      const u = await register({ ...f, role, categories: role === 'provider' ? cats : undefined });
      toast(u.role === 'provider' ? 'Account created. An admin will approve you soon.' : 'Account created!', 'success');
      nav(`/${u.role}`);
    } catch (err) {
      setError(errMsg(err));
    }
    setBusy(false);
  };

  return (
    <div className="auth-wrap">
      <motion.form onSubmit={submit} className="auth-card glass wide" initial={{ scale: 0.9, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 18 }}>
        <h2>Create your account</h2>
        <div className="seg">
          {['customer', 'provider'].map((r) => (
            <button type="button" key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>
              {role === r && <motion.span layoutId="segpill" className="pill" transition={{ type: 'spring', damping: 24, stiffness: 300 }} />}
              <span className="tab-label">{r === 'customer' ? '🧑 I need services' : '🛠️ I provide services'}</span>
            </button>
          ))}
        </div>
        <div className="row2">
          <label>Full name<input className="input" required minLength={2} value={f.name} onChange={set('name')} /></label>
          <label>Phone<input className="input" value={f.phone} onChange={set('phone')} placeholder="03xx xxxxxxx" /></label>
        </div>
        <div className="row2">
          <label>City<input className="input" value={f.city} onChange={set('city')} placeholder="Karachi" /></label>
          <label>Email<input className="input" type="email" required value={f.email} onChange={set('email')} /></label>
        </div>
        <label>Password<input className="input" type="password" required minLength={8} value={f.password} onChange={set('password')} /></label>
        <AnimatePresence>
          {role === 'provider' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
              <p className="muted" style={{ margin: '6px 0' }}>What do you offer?</p>
              <div className="chips">
                {[['home', '🏠 Home services'], ['health', '🩺 Health services']].map(([c, l]) => (
                  <motion.button type="button" whileTap={{ scale: 0.92 }} key={c} className={`chipbtn ${cats.includes(c) ? 'on' : ''}`} onClick={() => toggle(c)}>{l}</motion.button>
                ))}
              </div>
              <p className="hint">Providers are reviewed and approved by an admin before receiving jobs.</p>
            </motion.div>
          )}
        </AnimatePresence>
        {error && <motion.p className="error" animate={{ x: [0, -8, 8, -4, 4, 0] }}>{error}</motion.p>}
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} className="btn btn-primary full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</motion.button>
        <p className="muted center">Already registered? <Link to="/login" className="link">Login</Link></p>
      </motion.form>
    </div>
  );
}
