import { Snowflake } from "./Decor";

// Deterministic pseudo-random layout so server and client render identically.
const FLAKES = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 8 + ((i * 13) % 12),
  duration: 11 + ((i * 7) % 12),
  delay: -((i * 11) % 22),
  sway: 3 + ((i * 5) % 5),
  opacity: 0.35 + ((i * 3) % 5) / 10,
}));

export default function Snowfall() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {FLAKES.map((f, i) => (
        <div
          key={i}
          className="snowflake absolute top-0 text-[#AFC6D3]"
          style={{
            left: `${f.left}%`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <div className="snowflake-sway" style={{ animationDuration: `${f.sway}s` }}>
            <Snowflake size={f.size} />
          </div>
        </div>
      ))}
    </div>
  );
}
