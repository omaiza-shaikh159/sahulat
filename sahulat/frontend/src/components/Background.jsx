import { motion } from 'framer-motion';

const blobs = [
  { size: 520, x: '-10%', y: '-12%', c: 'rgba(37,99,235,.55)', d: 18 },
  { size: 440, x: '70%', y: '5%', c: 'rgba(56,189,248,.35)', d: 22 },
  { size: 560, x: '40%', y: '65%', c: 'rgba(29,78,216,.45)', d: 26 },
];

export default function Background() {
  return (
    <div className="bg" aria-hidden>
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="blob"
          style={{ width: b.size, height: b.size, left: b.x, top: b.y, background: b.c }}
          animate={{ x: [0, 80, -40, 0], y: [0, -60, 50, 0], scale: [1, 1.15, 0.95, 1] }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      {Array.from({ length: 16 }).map((_, i) => (
        <motion.span
          key={i}
          className="dot"
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
          animate={{ y: [0, -30, 0], opacity: [0.15, 0.7, 0.15] }}
          transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
      <div className="grid-overlay" />
    </div>
  );
}
