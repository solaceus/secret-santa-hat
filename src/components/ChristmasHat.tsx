/** The centerpiece: a big Santa hat sitting brim-up so slips can drop inside. */
export default function ChristmasHat({ className, width = 300 }: { className?: string; width?: number }) {
  return (
    <svg viewBox="0 0 320 280" width={width} className={className} role="img" aria-label="The Christmas hat">
      {/* floor shadow */}
      <ellipse cx={170} cy={258} rx={130} ry={11} fill="#4A2C17" opacity={0.12} />

      {/* body: a soft cone whose tip flops over to the right */}
      <path
        d="M46 84 C54 150 104 214 180 234 C220 244 258 248 286 236 C262 230 238 220 224 204 C252 162 268 122 274 84 Z"
        fill="#C62828"
      />
      {/* shading */}
      <path d="M70 100 C80 160 116 206 168 224" stroke="#E35050" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.45} />
      <path d="M252 100 C246 148 232 182 214 204" stroke="#8E1B1B" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.35} />
      <path d="M196 230 C226 238 254 240 276 236" stroke="#8E1B1B" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.35} />
      {/* gold stitching */}
      <path d="M84 168 Q150 196 236 166" stroke="#D4AF37" strokeWidth={3} strokeDasharray="7 7" fill="none" strokeLinecap="round" />
      {[112, 156, 200].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${i === 1 ? 202 : 194} l3 -7 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 z`}
          fill="#D4AF37"
          opacity={0.9}
        />
      ))}

      {/* pom-pom at the tip */}
      <g>
        <circle cx={292} cy={234} r={20} fill="#FFFDF9" />
        <circle cx={285} cy={226} r={6} fill="#fff" />
        <circle cx={298} cy={243} r={5} fill="#EEE6D8" />
        <circle cx={302} cy={227} r={4} fill="#EEE6D8" />
      </g>

      {/* fur trim rim */}
      <ellipse cx={160} cy={82} rx={124} ry={34} fill="#FFFDF9" />
      <ellipse cx={160} cy={88} rx={124} ry={30} fill="#F1E9DB" opacity={0.6} />
      {/* opening */}
      <ellipse cx={160} cy={76} rx={100} ry={18} fill="#5E1010" />
      <ellipse cx={160} cy={80} rx={92} ry={12} fill="#3E0909" />
      {/* fur texture bumps */}
      {[
        [48, 84], [66, 100], [92, 110], [124, 114], [160, 116], [196, 114], [228, 110], [254, 100], [272, 84],
        [60, 70], [272, 70], [80, 58], [240, 58],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 6 : 4.5} fill="#EFE7D8" />
      ))}

      {/* holly */}
      <g transform="translate(66 96) rotate(-12)">
        <path d="M0 0 C10 -18 30 -20 44 -10 C38 -6 40 2 34 4 C30 -2 22 0 18 6 C14 0 6 4 0 0 Z" fill="#1B5E20" />
        <path d="M0 0 C-10 -18 -30 -20 -44 -10 C-38 -6 -40 2 -34 4 C-30 -2 -22 0 -18 6 C-14 0 -6 4 0 0 Z" fill="#2E7D32" />
        <path d="M2 -2 C14 -10 28 -10 38 -8" stroke="#4C8C4A" strokeWidth={1.5} fill="none" />
        <path d="M-2 -2 C-14 -10 -28 -10 -38 -8" stroke="#4C8C4A" strokeWidth={1.5} fill="none" />
        <circle cx={-6} cy={4} r={7} fill="#C62828" />
        <circle cx={7} cy={5} r={7} fill="#B71C1C" />
        <circle cx={0} cy={-6} r={7} fill="#D32F2F" />
        <circle cx={-2} cy={-8} r={2} fill="#fff" opacity={0.7} />
      </g>
    </svg>
  );
}
