import { useId } from "react";
import { EYE_COLORS, HAIR_COLORS, SKIN_TONES, type AvatarConfig } from "@/lib/avatar";

/** Lighten (amt > 0) or darken (amt < 0) a hex color. */
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  const r = ch((n >> 16) & 255), g = ch((n >> 8) & 255), b = ch(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function starPoints(cx: number, cy: number, outer: number, inner: number) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

const INK = "#3B2418";
const EYE_L = 82;
const EYE_R = 118;
const EYE_Y = 98;
const JAW = "M56 100 C56 132 72 152 100 154 C128 152 144 132 144 100 C140 116 133 125 124 128 C116 120 84 120 76 128 C67 125 60 116 56 100 Z";

function OpenEye({ x, color, big }: { x: number; color: string; big?: boolean }) {
  const ry = big ? 12 : 10;
  return (
    <g>
      <ellipse cx={x} cy={EYE_Y} rx={big ? 10 : 9} ry={ry} fill="#fff" />
      <circle cx={x + 1} cy={EYE_Y + 1} r={big ? 6.5 : 6} fill={color} />
      <circle cx={x + 1} cy={EYE_Y + 1} r={3} fill="#1a1110" />
      <circle cx={x + 3.2} cy={EYE_Y - 2.2} r={1.8} fill="#fff" />
    </g>
  );
}

function ClosedEye({ x, happy = true }: { x: number; happy?: boolean }) {
  const d = happy ? `M${x - 8} ${EYE_Y + 2} Q${x} ${EYE_Y - 7} ${x + 8} ${EYE_Y + 2}` : `M${x - 8} ${EYE_Y} L${x + 8} ${EYE_Y}`;
  return <path d={d} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />;
}

function Face({ c, skin, hair }: { c: AvatarConfig; skin: string; hair: string }) {
  const eye = EYE_COLORS[c.eyeColor];
  const brow = shade(hair === HAIR_COLORS[4] ? "#9E9E9E" : hair, -0.1);
  const browY = c.expression === 3 ? 78 : 84;
  const blush = c.expression === 4 ? 0.7 : 0.4;
  const lid = shade(skin, -0.06);

  return (
    <g>
      {/* cheeks */}
      <ellipse cx={70} cy={115} rx={8} ry={5} fill="#FF7B7B" opacity={blush} />
      <ellipse cx={130} cy={115} rx={8} ry={5} fill="#FF7B7B" opacity={blush} />
      {/* brows */}
      <path d={`M73 ${browY} Q82 ${browY - 5} 91 ${browY}`} stroke={brow} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path
        d={c.expression === 2 ? `M109 ${browY - 5} Q118 ${browY - 11} 127 ${browY - 4}` : `M109 ${browY} Q118 ${browY - 5} 127 ${browY}`}
        stroke={brow}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      {/* eyes */}
      {c.expression === 0 && (<><OpenEye x={EYE_L} color={eye} /><OpenEye x={EYE_R} color={eye} /></>)}
      {c.expression === 1 && (<><OpenEye x={EYE_L} color={eye} /><ClosedEye x={EYE_R} /></>)}
      {c.expression === 2 && (
        <>
          <OpenEye x={EYE_L} color={eye} />
          <OpenEye x={EYE_R} color={eye} />
          <path d={`M${EYE_L - 11} ${EYE_Y - 1} Q${EYE_L} ${EYE_Y - 6} ${EYE_L + 11} ${EYE_Y - 1} L${EYE_L + 11} ${EYE_Y - 14} L${EYE_L - 11} ${EYE_Y - 14} Z`} fill={lid} />
          <path d={`M${EYE_L - 10} ${EYE_Y - 1} Q${EYE_L} ${EYE_Y - 6} ${EYE_L + 10} ${EYE_Y - 1}`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </>
      )}
      {c.expression === 3 && (<><OpenEye x={EYE_L} color={eye} big /><OpenEye x={EYE_R} color={eye} big /></>)}
      {c.expression === 4 && (<><ClosedEye x={EYE_L} /><ClosedEye x={EYE_R} /></>)}
      {/* nose */}
      <ellipse cx={100} cy={111} rx={5.5} ry={4.2} fill={shade(skin, -0.14)} />
      {/* mouth */}
      {c.expression === 0 && (
        <g>
          <path d="M84 121 Q100 142 116 121 Z" fill="#6D1B1B" />
          <ellipse cx={100} cy={131} rx={7} ry={4} fill="#FF8A80" />
        </g>
      )}
      {c.expression === 1 && (
        <g>
          <path d="M86 123 Q100 136 114 123" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M101 129 Q106 138 111 128 Z" fill="#FF8A80" />
        </g>
      )}
      {c.expression === 2 && (
        <g>
          <path d="M80 119 Q102 143 124 115 Q102 128 80 119 Z" fill="#6D1B1B" />
          <path d="M84 121 Q102 130 120 118 L119 122 Q102 134 86 125 Z" fill="#fff" />
        </g>
      )}
      {c.expression === 3 && <ellipse cx={100} cy={129} rx={7} ry={9} fill="#6D1B1B" />}
      {c.expression === 4 && <path d="M90 124 Q100 132 110 124" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />}
    </g>
  );
}

function BackHair({ style, color }: { style: number; color: string }) {
  if (style === 1)
    return <path d="M48 96 C44 58 70 44 100 44 C130 44 156 58 152 96 L156 138 C142 147 129 141 124 133 L76 133 C71 141 58 147 44 138 Z" fill={color} />;
  if (style === 4)
    return (
      <g fill={color}>
        <circle cx={100} cy={40} r={17} />
        <path d="M48 100 C44 58 70 44 100 44 C130 44 156 58 152 100 L158 176 C140 184 128 176 125 162 L75 162 C72 176 60 184 42 176 Z" />
      </g>
    );
  return null;
}

function FrontHair({ style, color }: { style: number; color: string }) {
  const dark = shade(color, -0.18);
  switch (style) {
    case 0:
      return <path d="M55 96 C51 55 80 43 102 44 C129 45 149 60 145 96 C141 80 132 71 120 67 C105 76 82 78 66 72 C60 80 57 88 55 96 Z" fill={color} />;
    case 1:
      return (
        <g>
          <path d="M53 100 C51 57 78 45 100 45 C123 45 150 57 147 100 C141 87 135 77 127 72 C119 81 109 83 100 76 C91 83 80 83 72 74 C64 80 58 89 53 100 Z" fill={color} />
          <path d="M100 50 C98 62 100 70 100 76" stroke={dark} strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>
      );
    case 2: {
      const angles = [-100, -76, -52, -28, -6, 16, 40, 64, 88, 104];
      return (
        <g fill={color}>
          <path d="M56 92 C56 58 76 50 100 50 C124 50 144 58 144 92 C130 74 70 74 56 92 Z" />
          {angles.map((a) => {
            const rad = (a * Math.PI) / 180;
            return <circle key={a} cx={100 + 47 * Math.sin(rad)} cy={95 - 46 * Math.cos(rad)} r={13} />;
          })}
        </g>
      );
    }
    case 3:
      return <path d="M54 96 L49 70 L62 74 L59 49 L76 60 L81 36 L94 54 L104 32 L112 54 L127 38 L128 60 L145 51 L140 74 L152 71 L146 96 C138 80 120 72 100 72 C80 72 62 80 54 96 Z" fill={color} />;
    default:
      return (
        <g>
          <path d="M55 94 C54 58 78 47 100 47 C122 47 146 58 145 94 C136 73 120 64 100 64 C80 64 64 73 55 94 Z" fill={color} />
          <path d="M100 48 L100 63" stroke={dark} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
  }
}

function FacialHair({ kind, color, beforeMouth }: { kind: number; color: string; beforeMouth: boolean }) {
  const stache = <path d="M82 119 Q91 109 100 116 Q109 109 118 119 Q109 123 100 120 Q91 123 82 119 Z" fill={color} />;
  if (beforeMouth) {
    if (kind === 3) return <path d={JAW} fill={color} />;
    if (kind === 4) return <path d={JAW} fill={color} opacity={0.28} />;
    return null;
  }
  if (kind === 1 || kind === 3) return stache;
  if (kind === 2)
    return (
      <g fill={color}>
        <path d="M88 136 Q100 158 112 136 Q100 144 88 136 Z" />
        <path d="M88 118 Q100 112 112 118 Q100 121 88 118 Z" />
      </g>
    );
  return null;
}

function Glasses({ kind }: { kind: number }) {
  const s = { stroke: "#2D1B12", strokeWidth: 3.5, fill: "none", strokeLinecap: "round" as const };
  const temples = (
    <>
      <path d="M68 96 L57 93" {...s} />
      <path d="M132 96 L143 93" {...s} />
    </>
  );
  switch (kind) {
    case 1:
      return (
        <g>
          <circle cx={EYE_L} cy={EYE_Y} r={14} {...s} fill="rgba(255,255,255,0.15)" />
          <circle cx={EYE_R} cy={EYE_Y} r={14} {...s} fill="rgba(255,255,255,0.15)" />
          <path d="M96 97 Q100 94 104 97" {...s} />
          {temples}
        </g>
      );
    case 2:
      return (
        <g>
          <rect x={68} y={87} width={28} height={22} rx={4} {...s} fill="rgba(255,255,255,0.15)" />
          <rect x={104} y={87} width={28} height={22} rx={4} {...s} fill="rgba(255,255,255,0.15)" />
          <path d="M96 96 L104 96" {...s} />
          {temples}
        </g>
      );
    case 3:
      return (
        <g>
          <rect x={66} y={88} width={30} height={20} rx={8} fill="#1F1F1F" stroke="#111" strokeWidth={3} />
          <rect x={104} y={88} width={30} height={20} rx={8} fill="#1F1F1F" stroke="#111" strokeWidth={3} />
          <path d="M96 95 L104 95" {...s} stroke="#111" />
          <path d="M71 93 L78 93" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
          <path d="M109 93 L116 93" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
          {temples}
        </g>
      );
    case 4:
      return (
        <g>
          <polygon points={starPoints(EYE_L, EYE_Y, 17, 8.5)} fill="rgba(212,175,55,0.22)" stroke="#D4AF37" strokeWidth={3.2} strokeLinejoin="round" />
          <polygon points={starPoints(EYE_R, EYE_Y, 17, 8.5)} fill="rgba(212,175,55,0.22)" stroke="#D4AF37" strokeWidth={3.2} strokeLinejoin="round" />
          <path d="M97 97 L103 97" stroke="#D4AF37" strokeWidth={3} strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

function Headwear({ kind }: { kind: number }) {
  switch (kind) {
    case 1: // Santa hat
      return (
        <g>
          <path d="M56 70 Q72 20 126 24 Q162 28 170 88 L157 90 Q151 58 133 50 Q141 60 145 70 Z" fill="#C62828" />
          <path d="M70 58 Q90 36 120 34" stroke="#E35050" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />
          <circle cx={163} cy={93} r={11} fill="#FFFDF9" />
          <rect x={46} y={58} width={108} height={22} rx={11} fill="#FFFDF9" />
          <path d="M54 69 h92" stroke="#EDE5D8" strokeWidth={3} strokeDasharray="2 7" strokeLinecap="round" />
        </g>
      );
    case 2: // Reindeer antlers
      return (
        <g strokeLinecap="round" fill="none">
          <path d="M66 62 L54 26 M58 38 L40 32 M60 47 L72 30" stroke="#8D6E63" strokeWidth={7} />
          <path d="M134 62 L146 26 M142 38 L160 32 M140 47 L128 30" stroke="#8D6E63" strokeWidth={7} />
          <path d="M58 70 Q100 38 142 70" stroke="#5D4037" strokeWidth={6} />
          <circle cx={100} cy={54} r={6} fill="#C62828" />
          <path d="M92 50 L100 54 L92 58 Z M108 50 L100 54 L108 58 Z" fill="#C62828" />
        </g>
      );
    case 3: // Elf hat
      return (
        <g>
          <path d="M56 68 Q76 20 120 14 Q108 38 146 68 Z" fill="#2E7D32" />
          <path d="M74 52 Q90 32 112 22" stroke="#4CAF50" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
          <circle cx={120} cy={15} r={7} fill="#D4AF37" />
          <path d="M46 60 L54 78 L62 60 L70 78 L78 60 L86 78 L94 60 L102 78 L110 60 L118 78 L126 60 L134 78 L142 60 L150 78 L154 60 Q100 52 46 60 Z" fill="#C62828" />
        </g>
      );
    case 4: // Cozy beanie
      return (
        <g>
          <path d="M54 76 C52 30 148 30 146 76 Z" fill="#1B5E20" />
          <path d="M58 60 C76 52 124 52 142 60" stroke="#D4AF37" strokeWidth={5} fill="none" />
          <circle cx={100} cy={30} r={12} fill="#FFFDF9" />
          <rect x={50} y={66} width={100} height={18} rx={8} fill="#2E7D32" />
          {[58, 66, 74, 82, 90, 98, 106, 114, 122, 130, 138].map((x) => (
            <path key={x} d={`M${x} 69 V81`} stroke="#1B5E20" strokeWidth={2} strokeLinecap="round" />
          ))}
        </g>
      );
    default:
      return null;
  }
}

export interface AvatarProps {
  config: AvatarConfig;
  size?: number;
  className?: string;
  /** Show the festive green background disc. */
  background?: boolean;
  title?: string;
  /** Zoom into part of the character (used for option thumbnails). */
  crop?: "full" | "face" | "lower" | "top";
}

const CROPS = { full: "0 0 200 200", face: "46 58 108 108", lower: "46 74 108 108", top: "16 2 168 168" } as const;

/** Duolingo-style layered SVG character. */
export default function Avatar({ config: c, size = 96, className, background = true, title, crop = "full" }: AvatarProps) {
  const clip = `av${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const skin = SKIN_TONES[c.skin];
  const hair = HAIR_COLORS[c.hairColor];

  return (
    <svg viewBox={CROPS[crop]} width={size} height={size} className={className} role="img" aria-label={title ?? "Avatar"}>
      <defs>
        <clipPath id={clip}>
          <circle cx={100} cy={100} r={100} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        {background && (
          <g>
            <circle cx={100} cy={100} r={100} fill="#1B5E20" />
            <circle cx={100} cy={100} r={88} fill="#2E7D32" />
            {[[30, 40], [168, 52], [40, 150], [160, 140], [100, 18], [20, 96], [182, 100]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i % 2 ? 2.5 : 3.5} fill="#FFFDF9" opacity={0.75} />
            ))}
          </g>
        )}
        {/* sweater */}
        <path d="M28 200 C28 164 60 150 100 150 C140 150 172 164 172 200 Z" fill="#C62828" />
        <path d="M44 186 h112" stroke="#FFFDF9" strokeWidth={4} strokeDasharray="6 8" strokeLinecap="round" opacity={0.85} />
        {/* neck */}
        <rect x={87} y={132} width={26} height={24} rx={9} fill={shade(skin, -0.1)} />
        <path d="M76 153 Q100 170 124 153" stroke="#FFFDF9" strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* ears */}
        <circle cx={56} cy={103} r={9.5} fill={skin} />
        <circle cx={144} cy={103} r={9.5} fill={skin} />
        <circle cx={56} cy={103} r={4.5} fill={shade(skin, -0.12)} />
        <circle cx={144} cy={103} r={4.5} fill={shade(skin, -0.12)} />
        <BackHair style={c.hairStyle} color={hair} />
        {/* head */}
        <ellipse cx={100} cy={98} rx={45} ry={49} fill={skin} />
        <FacialHair kind={c.facialHair} color={hair} beforeMouth />
        <Face c={c} skin={skin} hair={hair} />
        <FacialHair kind={c.facialHair} color={hair} beforeMouth={false} />
        <FrontHair style={c.hairStyle} color={hair} />
        <Glasses kind={c.glasses} />
        <Headwear kind={c.headwear} />
      </g>
    </svg>
  );
}
