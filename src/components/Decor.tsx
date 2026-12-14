/** A striped candy cane; flip it with `mirror` for symmetric corner accents. */
export function CandyCane({ className, mirror, size = 56 }: { className?: string; mirror?: boolean; size?: number }) {
  const d = "M18 92 L18 30 C18 12 50 12 50 30 L50 38";
  return (
    <svg
      viewBox="0 0 68 100"
      width={size * 0.68}
      height={size}
      className={className}
      style={mirror ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <path d={d} stroke="#9E1B1B" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.25} transform="translate(2 2)" />
      <path d={d} stroke="#FFFDF9" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={d} stroke="#C62828" strokeWidth={12} fill="none" strokeDasharray="7 7" />
      <path d="M14 88 L14 32" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
}

export function Snowflake({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className={className} aria-hidden>
      <g stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -10 V10" />
            <path d="M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7" fill="none" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Decorative candy canes pinned to the top corners of a card. */
export function CandyCorners() {
  return (
    <>
      <CandyCane className="pointer-events-none absolute -left-3 -top-5 rotate-[-14deg]" size={52} />
      <CandyCane className="pointer-events-none absolute -right-3 -top-5 rotate-[14deg]" size={52} mirror />
    </>
  );
}

export function Holly({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <svg viewBox="-46 -22 92 36" width={size} height={size * 0.4} className={className} aria-hidden>
      <path d="M0 0 C10 -18 30 -20 44 -10 C38 -6 40 2 34 4 C30 -2 22 0 18 6 C14 0 6 4 0 0 Z" fill="#1B5E20" />
      <path d="M0 0 C-10 -18 -30 -20 -44 -10 C-38 -6 -40 2 -34 4 C-30 -2 -22 0 -18 6 C-14 0 -6 4 0 0 Z" fill="#2E7D32" />
      <circle cx={-6} cy={3} r={6} fill="#C62828" />
      <circle cx={6} cy={4} r={6} fill="#B71C1C" />
      <circle cx={0} cy={-5} r={6} fill="#D32F2F" />
    </svg>
  );
}
