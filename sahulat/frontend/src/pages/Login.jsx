import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const u = await login(f.email, f.password);
      toast(`Welcome back, ${u.name.split(' ')[0]}!`, 'success');
      nav(`/${u.role}`);
    } catch (err) {
      setError(err.msg || err.message);
    } finally { setBusy(false); }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      {/* LEFT SIDE - Miss wali design */}
      <div style={{ flex: 1, background: 'linear-gradient(160deg, #0f766e, #14b8a6)', color: 'white', padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <h1 style={{ fontSize: 42, margin: 0 }}>Sahulat</h1>
        <p style={{ fontSize: 20, fontWeight: 'bold', marginTop: 10 }}>Your services, all in one place.</p>
        <p style={{ opacity: 0.9 }}>Book trusted home services in minutes. Plumbers, electricians, cleaners & more.</p>
        <div style={{ marginTop: 30, background: 'rgba(255,255,255,0.15)', padding: 20, borderRadius: 16 }}>
          <p>✅ Live status tracking</p>
          <p>✅ One-tap payment</p>
          <p>✅ Verified providers</p>
        </div>
      </div>

      {/* RIGHT SIDE - Login Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', padding: 20 }}>
        <form onSubmit={submit} style={{ width: '100%', maxWidth: 400 }}>
          <h2 style={{ fontSize: 28, marginBottom: 5 }}>Welcome back</h2>
          <p style={{ color: '#666', marginBottom: 25 }}>Log in to your account</p>

          {error && <p style={{ color: 'red', background: '#ffe5e5', padding: 10, borderRadius: 8 }}>{error}</p>}

          <label>Email</label>
          <input style={{ width: '100%', padding: 12, margin: '8px 0 16px', borderRadius: 10, border: '1px solid #ddd' }}
            placeholder="you@example.com" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required />

          <label>Password</label>
          <input type="password" style={{ width: '100%', padding: 12, margin: '8px 0 16px', borderRadius: 10, border: '1px solid #ddd' }}
            placeholder="••••••••" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} required />

          <button disabled={busy} style={{ width: '100%', padding: 14, background: '#0f766e', color: 'white', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 'bold', cursor: 'pointer' }}>
            {busy ? 'Logging in...' : 'Log in'}
          </button>

          <p style={{ textAlign: 'center', marginTop: 20 }}>
            New here? <Link to="/register" style={{ color: '#0f766e', fontWeight: 'bold' }}>Create account</Link>
          </p>
      
  </form>
  </div>
  </div>
  );
  }
