import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView } from 'framer-motion';

export const money = (n) => `Rs ${Number(n || 0).toLocaleString()}`;
export const fmtDate = (d) => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
export const errMsg = (e) =>
  e?.response?.data?.message ||
  e?.message ||
  'Something went wrong';

export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
export const pop = { hidden: { opacity: 0, y: 26, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', damping: 20, stiffness: 220 } } };

export const Reveal = ({ children, delay = 0, y = 34, className = '' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

export function Counter({ to = 0, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease: 'easeOut', onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{prefix}{v.toLocaleString()}{suffix}</span>;
}

const LABEL = { pending: 'Pending', accepted: 'Accepted', in_progress: 'In progress', completed: 'Completed', cancelled: 'Cancelled', active: 'Active', suspended: 'Suspended' };
export const StatusBadge = ({ s }) => <span className={`badge b-${s}`}>{LABEL[s] || s}</span>;

export function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="modal glass"
            initial={{ scale: 0.85, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-head">
              <h3>{title}</h3>
              <button className="x" onClick={onClose} aria-label="Close">✕</button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs">
      {tabs.map((t) => (
        <button key={t.id} className={`tab ${value === t.id ? 'on' : ''}`} onClick={() => onChange(t.id)}>
          {value === t.id && <motion.span layoutId="tabpill" className="pill" transition={{ type: 'spring', damping: 24, stiffness: 300 }} />}
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

export const Empty = ({ icon = '✨', text }) => (
  <motion.div className="empty" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
    <motion.div className="empty-icon" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}>{icon}</motion.div>
    <p>{text}</p>
  </motion.div>
);

export const Stars = ({ value = 0, onChange }) => (
  <span className="stars">
    {[1, 2, 3, 4, 5].map((n) => (
      <motion.button
        type="button"
        key={n}
        whileHover={{ scale: 1.3, rotate: 12 }}
        whileTap={{ scale: 0.8 }}
        className={n <= value ? 'on' : ''}
        onClick={() => onChange && onChange(n)}
        disabled={!onChange}
      >
        ★
      </motion.button>
    ))}
  </span>
);

export const Spinner = () => <div className="spinner" />;
