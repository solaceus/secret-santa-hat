"use client";

import { motion } from "framer-motion";

const COLORS = ["#C62828", "#1B5E20", "#D4AF37", "#FFFDF9", "#E57373"];
const PIECES = Array.from({ length: 26 }, (_, i) => ({
  x: ((i * 47) % 100) - 50,
  y: -60 - ((i * 29) % 70),
  r: (i * 53) % 360,
  color: COLORS[i % COLORS.length],
  w: 6 + (i % 3) * 2,
  delay: (i % 6) * 0.03,
}));

/** A small one-shot confetti burst; place inside a relatively positioned parent. */
export default function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center" aria-hidden>
      {PIECES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute block rounded-sm"
          style={{ width: p.w, height: p.w * 1.6, background: p.color, boxShadow: "0 0 0 1px rgba(0,0,0,0.05)" }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
          animate={{ x: p.x * 4, y: [p.y * 2, p.y * 2 + 220], rotate: p.r * 3, opacity: [1, 1, 0] }}
          transition={{ duration: 1.8, delay: p.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}
