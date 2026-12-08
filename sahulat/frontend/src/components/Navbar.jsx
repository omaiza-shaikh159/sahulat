import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../AuthContext.jsx';

const HOME = { customer: '/customer', provider: '/provider', admin: '/admin' };

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <motion.header className="nav glass" initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 18 }}>
      <Link to="/" className="logo">
        <motion.span className="logo-mark" animate={{ rotate: [0, 8, -8, 0] }} transition={{ repeat: Infinity, duration: 5 }}>S</motion.span>
        Sahulat
      </Link>
      <nav className="nav-right">
        {user ? (
          <>
            <Link className="nav-link" to={HOME[user.role]}>Dashboard</Link>
            <span className="chip">{user.name.split(' ')[0]} · {user.role}</span>
            <motion.button whileTap={{ scale: 0.92 }} className="btn btn-ghost sm" onClick={async () => { await logout(); nav('/'); }}>
              Logout
            </motion.button>
          </>
        ) : (
          <>
            <Link className="nav-link" to="/login">Login</Link>
            <Link to="/register"><motion.span whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="btn btn-primary sm">Get started</motion.span></Link>
          </>
        )}
      </nav>
    </motion.header>
  );
}
