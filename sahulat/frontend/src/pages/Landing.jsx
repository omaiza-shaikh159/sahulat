
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../api';
import { Counter, Reveal, stagger, pop, money } from '../components/ui.jsx';

const FALLBACK = [
  { _id: 1, icon: '❄️', name: 'AC Repair & Service', category: 'home', price: 2500, description: 'Gas refill, cleaning and repair.' },
  { _id: 2, icon: '🚰', name: 'Plumbing', category: 'home', price: 1500, description: 'Leaks, taps and pipe fittings.' },
  { _id: 3, icon: '💡', name: 'Electrician', category: 'home', price: 1200, description: 'Safe wiring and repairs.' },
  { _id: 4, icon: '🩺', name: 'Doctor Home Visit', category: 'health', price: 3000, description: 'Licensed doctor at your door.' },
  { _id: 5, icon: '💉', name: 'Nurse Care', category: 'health', price: 2000, description: 'Injections, IV drips, dressings.' },
  { _id: 6, icon: '🧪', name: 'Lab Sample Collection', category: 'health', price: 800, description: 'Samples collected from home.' },
];

const floaters = [
  { e: '🏠', x: '4%', y: '18%', d: 0 },
  { e: '🩺', x: '88%', y: '14%', d: 0.6 },
  { e: '🔧', x: '10%', y: '70%', d: 1.1 },
  { e: '💊', x: '84%', y: '66%', d: 1.6 },
  { e: '⚡', x: '48%', y: '4%', d: 2.1 },
];

const steps = [
  { n: '01', t: 'Choose a service', p: 'Pick from verified home and health services.' },
  { n: '02', t: 'Book in seconds', p: 'Tell us where and when. The price is fixed upfront.' },
  { n: '03', t: 'Track live', p: 'A nearby provider accepts and you see every update in real time.' },
];

const roles = [
  { i: '🧑‍💼', t: 'Customers', p: 'Book, track, cancel and review services.' },
  { i: '🛠️', t: 'Providers', p: 'Get live job alerts, accept work and earn.' },
  { i: '🛡️', t: 'Admins', p: 'Approve providers, manage services and monitor the marketplace.' },
];

export default function Landing() {
  const [services, setServices] = useState(FALLBACK);
  useEffect(() => {
    api.get('/services').then((r) => r.data.length && setServices(r.data)).catch(() => {});
  }, []);

  return (
    <div className="landing">
      <section className="hero">
        {floaters.map((f) => (
          <motion.div
            key={f.e}
            className="floater glass"
            style={{ left: f.x, top: f.y }}
            animate={{ y: [0, -22, 0], rotate: [-6, 6, -6] }}
            transition={{ duration: 5, repeat: Infinity, delay: f.d, ease: 'easeInOut' }}
          >
            {f.e}
          </motion.div>
        ))}
        <motion.span className="eyebrow" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
          ✨ Pakistan's trusted services marketplace
        </motion.span>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.8 }}>
          Home & Health services,<br /><span className="grad">right at your doorstep</span>
        </motion.h1>
        <motion.p className="lead" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }}>
          Book trusted professionals in seconds, follow your booking live, and stay safe with verified providers.
        </motion.p>
        <motion.div className="cta" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <Link to="/register"><motion.span whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }} className="btn btn-primary lg glow">Book a service</motion.span></Link>
          <Link to="/register"><motion.span whileHover={{ scale: 1.07 }} whileTap={{ scale: 0.95 }} className="btn btn-ghost lg">Become a provider</motion.span></Link>
        </motion.div>
        <div className="stats">
          {[['Happy customers', 12000, '+'], ['Verified providers', 850, '+'], ['Services done', 48000, '+']].map(([l, n, s], i) => (
            <motion.div key={l} className="stat glass" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 + i * 0.15 }} whileHover={{ y: -6 }}>
              <b><Counter to={n} suffix={s} /></b>
              <span>{l}</span>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="marquee"><div className="marquee-track">
        {[...services, ...services].map((s, i) => <span key={i}>{s.icon} {s.name}</span>)}
      </div></div>

      <section className="section">
        <Reveal><h2 className="h2">Popular <span className="grad">services</span></h2></Reveal>
        <motion.div className="grid" variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
          {services.slice(0, 8).map((s) => (
            <motion.div key={s._id} variants={pop} whileHover={{ y: -10, rotateX: 4, scale: 1.03 }} className="card glass svc">
              <motion.div className="svc-icon" whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>{s.icon}</motion.div>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <div className="svc-foot"><span className={`tag t-${s.category}`}>{s.category}</span><b>{money(s.price)}</b></div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="section">
        <Reveal><h2 className="h2">How it <span className="grad">works</span></h2></Reveal>
        <div className="grid g3">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.12}>
              <motion.div whileHover={{ y: -8 }} className="card glass step">
                <span className="step-n">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <Reveal><h2 className="h2">One platform, <span className="grad">three roles</span></h2></Reveal>
        <div className="grid g3">
          {roles.map((r, i) => (
            <Reveal key={r.t} delay={i * 0.12}>
              <motion.div whileHover={{ scale: 1.04 }} className="card glass role">
                <motion.div className="role-i" animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 + i }}>{r.i}</motion.div>
                <h3>{r.t}</h3>
                <p>{r.p}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
        <Reveal><p className="secure">🔒 Every sensitive action is verified on the server by role and ownership.</p></Reveal>
      </section>

      <footer className="footer">© {new Date().getFullYear()} Sahulat · Built with the MERN stack</footer>
    </div>
  );
}
