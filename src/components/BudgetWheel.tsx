"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { musicBox } from "@/lib/music";
import { CandyCorners } from "./Decor";
import Confetti from "./Confetti";

/** $1, $3, $5 repeated three times around the wheel: 9 slices of 40°. */
export const SLICES = [1, 3, 5, 1, 3, 5, 1, 3, 5] as const;
const SEG = 360 / SLICES.length;
const COLORS: Record<number, string> = { 1: "#1B5E20", 3: "#C62828", 5: "#D4AF37" };
const TEXT: Record<number, string> = { 1: "#FFFDF9", 3: "#FFFDF9", 5: "#4A2C17" };

const mod360 = (a: number) => ((a % 360) + 360) % 360;

/**
 * Which slice sits under the top pointer after rotating the wheel clockwise by `rotation`°.
 * Slice i is centered at i*SEG (measured clockwise from 12 o'clock) before rotation.
 */
export function sliceAtPointer(rotation: number): number {
  return SLICES[Math.round(mod360(-rotation) / SEG) % SLICES.length];
}

/**
 * The rig: choose a random "$3" slice, aim for a point well inside it (±10° of center in a
 * 40° slice), then add 6–8 full turns so it still looks like an honest, fast spin.
 */
export function riggedRotation(current: number): number {
  const threes = SLICES.flatMap((v, i) => (v === 3 ? [i] : []));
  const slice = threes[Math.floor(Math.random() * threes.length)];
  const jitter = (Math.random() * 2 - 1) * 10;
  const target = mod360(-(slice * SEG + jitter));
  const delta = mod360(target - mod360(current));
  const spins = 6 + Math.floor(Math.random() * 3);
  return current + spins * 360 + delta;
}

function polar(angleDeg: number, r: number) {
  const a = (angleDeg * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
}

function slicePath(i: number, r: number) {
  const [x0, y0] = polar(i * SEG - SEG / 2, r);
  const [x1, y1] = polar(i * SEG + SEG / 2, r);
  return `M0 0 L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
}

function WheelFace() {
  return (
    <svg viewBox="-110 -110 220 220" className="h-full w-full drop-shadow-xl">
      <circle r={108} fill="#8E1B1B" />
      <circle r={102} fill="#D4AF37" />
      {SLICES.map((v, i) => (
        <path key={i} d={slicePath(i, 94)} fill={COLORS[v]} stroke="#FFFDF9" strokeWidth={2} />
      ))}
      {SLICES.map((v, i) => (
        <g key={`t${i}`} transform={`rotate(${i * SEG}) translate(0 -64)`}>
          <text
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={v === 3 ? 26 : 24}
            fontWeight={800}
            fill={TEXT[v]}
            style={{ fontFamily: "var(--font-display)" }}
          >
            ${v}
          </text>
        </g>
      ))}
      {/* twinkle lights on the rim */}
      {Array.from({ length: 18 }, (_, i) => {
        const [x, y] = polar(i * 20, 99);
        return <circle key={i} cx={x} cy={y} r={3.2} fill={i % 2 ? "#FFFDF9" : "#FFE082"} className="twinkle" style={{ animationDelay: `${(i % 4) * 0.3}s` }} />;
      })}
      <circle r={20} fill="#FFFDF9" stroke="#D4AF37" strokeWidth={4} />
      <path d="M0 -11 L3 -3.5 L11 -3.5 L4.5 1.5 L7 9.5 L0 4.5 L-7 9.5 L-4.5 1.5 L-11 -3.5 L-3 -3.5 Z" fill="#D4AF37" />
    </svg>
  );
}

export default function BudgetWheel({ onContinue }: { onContinue: () => void }) {
  const [rotation, setRotation] = useState(0);
  const [phase, setPhase] = useState<"idle" | "spinning" | "done">("idle");
  const [result, setResult] = useState<number | null>(null);

  const spin = () => {
    if (phase === "spinning") return;
    setResult(null);
    setPhase("spinning");
    setRotation((r) => riggedRotation(r));
  };

  const landed = () => {
    if (phase !== "spinning") return;
    setResult(sliceAtPointer(rotation));
    setPhase("done");
    musicBox?.sparkle();
  };

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center px-4 pb-10 pt-4 text-center">
      <motion.h1
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="font-display text-4xl font-bold leading-tight text-crimson sm:text-5xl"
      >
        Spin for the Gift Budget!
      </motion.h1>
      <p className="mt-2 text-cocoa/80">Before we fill the hat, let fate (and a little elf magic) decide.</p>

      <div className="relative mt-6 aspect-square w-full max-w-[340px]">
        {/* pointer */}
        <div className="absolute left-1/2 top-[-14px] z-10 -translate-x-1/2">
          <svg width={44} height={52} viewBox="0 0 44 52" aria-hidden>
            <path d="M22 50 L4 10 Q22 -6 40 10 Z" fill="#FFFDF9" stroke="#8E1B1B" strokeWidth={4} strokeLinejoin="round" />
            <circle cx={22} cy={16} r={6} fill="#C62828" />
          </svg>
        </div>
        <motion.div
          className="h-full w-full"
          animate={{ rotate: rotation }}
          transition={phase === "spinning" ? { duration: 5.4, ease: [0.12, 0.75, 0.18, 1] } : { duration: 0 }}
          onAnimationComplete={landed}
        >
          <WheelFace />
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {phase !== "done" ? (
          <motion.button
            key="spin"
            type="button"
            onClick={spin}
            disabled={phase === "spinning"}
            exit={{ scale: 0.8, opacity: 0 }}
            whileTap={{ scale: 0.95 }}
            className="btn-primary mt-8 min-w-48 text-xl disabled:opacity-70"
          >
            {phase === "spinning" ? "Spinning…" : "Spin!"}
          </motion.button>
        ) : (
          <motion.div
            key="banner"
            initial={{ scale: 0.6, opacity: 0, rotate: -4 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="paper relative mt-8 w-full rounded-3xl px-5 pb-5 pt-7"
          >
            <CandyCorners />
            <Confetti />
            <p className="font-display text-3xl font-bold leading-tight text-crimson">
              The wheel has spoken: ${result} Budget!
            </p>
            <p className="mt-1 font-semibold text-evergreen">(Good luck!)</p>
            <button type="button" onClick={onContinue} className="btn-green mt-5 w-full text-lg">
              Continue to the Hat Room →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
