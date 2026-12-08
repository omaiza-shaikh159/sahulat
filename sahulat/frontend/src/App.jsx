import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from './AuthContext.jsx';
import Background from './components/Background.jsx';
import Navbar from './components/Navbar.jsx';
import { Spinner } from './components/ui.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Customer from './pages/Customer.jsx';
import Provider from './pages/Provider.jsx';
import Admin from './pages/Admin.jsx';

const HOME = { customer: '/customer', provider: '/provider', admin: '/admin' };

// UI-level route guard (the REAL security is enforced by the backend on every request)
function Guard({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-screen"><Spinner /></div>;
  return user ? <Navigate to={HOME[user.role]} replace /> : children;
}

const Page = ({ children }) => (
  <motion.main
    initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
    exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
    transition={{ duration: 0.4 }}
  >
    {children}
  </motion.main>
);

export default function App() {
  const location = useLocation();
  return (
    <>
      <Background />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Landing /></Page>} />
          <Route path="/login" element={<GuestOnly><Page><Login /></Page></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Page><Register /></Page></GuestOnly>} />
          <Route path="/customer" element={<Guard role="customer"><Page><Customer /></Page></Guard>} />
          <Route path="/provider" element={<Guard role="provider"><Page><Provider /></Page></Guard>} />
          <Route path="/admin" element={<Guard role="admin"><Page><Admin /></Page></Guard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
