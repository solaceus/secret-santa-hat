"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MatchReveal, PublicParticipant } from "@/lib/types";
import { musicBox } from "@/lib/music";
import Avatar from "./Avatar";
import ChristmasHat from "./ChristmasHat";
import Confetti from "./Confetti";
import { Holly } from "./Decor";

export async function drawMatch(code: string, participantId: string, pin: string): Promise<MatchReveal> {
  const res = await fetch(`/api/hats/${code}/draw`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ participantId, pin }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Couldn't draw your slip.");
  return data.match as MatchReveal;
}

export function PinInput({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  return (
    <input
      className="field mx-auto block w-44 text-center font-mono text-3xl tracking-[0.5em]"
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 4))}
      inputMode="numeric"
      maxLength={4}
      placeholder="••••"
      type="password"
      autoComplete="off"
      autoFocus={autoFocus}
      aria-label="4-digit PIN"
    />
  );
}

/** The unfolded slip showing who you're gifting. */
export function MatchCard({ match, animate = true }: { match: MatchReveal; animate?: boolean }) {
  return (
    <motion.div
      className="paper relative overflow-hidden rounded-2xl px-5 pb-5 pt-6 text-center"
      style={{ transformOrigin: "top center" }}
      initial={animate ? { rotateX: -90, scaleY: 0.3, opacity: 0 } : false}
      animate={{ rotateX: 0, scaleY: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 14 }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-cocoa/10" />
      <div className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-cocoa/10" />
      <Holly className="mx-auto mb-1" size={52} />
      <p className="text-xs font-bold uppercase tracking-widest text-cocoa/60">You&apos;re Secret Santa for</p>
      <div className="mx-auto mt-2 w-fit rounded-full border-4 border-dashed border-crimson/50 p-1">
        <Avatar config={match.avatar} size={120} title={match.name} />
      </div>
      <p className="mt-2 font-display text-4xl font-bold text-crimson">{match.name}</p>
      <div className="mt-3 rounded-xl bg-snow-deep/50 px-3 py-2 text-left">
        <p className="text-xs font-bold uppercase tracking-wider text-evergreen">Their wishlist</p>
        <p className="mt-0.5 whitespace-pre-wrap text-cocoa">{match.wishlist || "No hints given — surprise them!"}</p>
      </div>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-sm font-extrabold text-cocoa">
        🎁 Remember: ${match.budget} budget
      </p>
    </motion.div>
  );
}

type Phase = "pin" | "pulling" | "reveal";

/** Modal: enter PIN → slip pulls out of the hat → unfolds to reveal your match. */
export default function DrawFlow({
  code,
  participant,
  onClose,
  onRevealed,
}: {
  code: string;
  participant: PublicParticipant;
  onClose: () => void;
  onRevealed: (participantId: string) => void;
}) {
  const [pin, setPin] = useState("");
  const [phase, setPhase] = useState<Phase>("pin");
  const [match, setMatch] = useState<MatchReveal | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== "pulling") return;
    const t = setTimeout(() => {
      setPhase("reveal");
      musicBox?.sparkle();
    }, 1900);
    return () => clearTimeout(t);
  }, [phase]);

  const draw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return setErr("Enter your 4-digit PIN.");
    setBusy(true);
    setErr(null);
    try {
      setMatch(await drawMatch(code, participant.id, pin));
      setPhase("pulling");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-evergreen-dark/70 p-3 backdrop-blur-sm sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="relative max-h-[92vh] w-full max-w-sm overflow-y-auto rounded-3xl bg-snow p-5 shadow-2xl"
        initial={{ y: 60, scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        style={{ perspective: 900 }}
      >
        {phase === "pin" && (
          <button type="button" onClick={onClose} className="absolute right-3 top-3 rounded-full px-2 text-2xl leading-none text-cocoa/50 hover:text-cocoa" aria-label="Close">
            ×
          </button>
        )}

        <AnimatePresence mode="wait">
          {phase === "pin" && (
            <motion.form key="pin" onSubmit={draw} exit={{ opacity: 0, y: -10 }} className="text-center">
              <Avatar config={participant.avatar} size={96} className="mx-auto" />
              <h2 className="mt-2 font-display text-3xl font-bold text-evergreen">Hi, {participant.name}!</h2>
              <p className="mb-4 text-sm text-cocoa/70">
                {participant.hasDrawn ? "Enter your PIN to peek at your slip again." : "Enter your secret PIN to draw your slip."}
              </p>
              <PinInput value={pin} onChange={setPin} autoFocus />
              {err && <p className="mt-3 rounded-xl bg-crimson/10 px-3 py-2 text-sm font-semibold text-crimson">{err}</p>}
              <button type="submit" disabled={busy} className="btn-primary mt-5 w-full text-lg disabled:opacity-60">
                {busy ? "Reaching into the hat…" : participant.hasDrawn ? "Peek at my slip" : "Draw from the Hat"}
              </button>
              <p className="mt-3 text-xs text-cocoa/50">Not {participant.name}? Close this and tap your own name.</p>
            </motion.form>
          )}

          {phase === "pulling" && match && (
            <motion.div key="pull" className="relative flex h-80 flex-col items-center justify-end" exit={{ opacity: 0 }}>
              <motion.div
                className="paper absolute left-1/2 top-[150px] z-10 -ml-14 h-16 w-28 rounded-md"
                initial={{ y: 40, scale: 0.4, opacity: 0, rotate: 0 }}
                animate={{ y: [40, -10, -120], scale: [0.4, 0.8, 1.1], opacity: [0, 1, 1], rotate: [0, -8, 6] }}
                transition={{ duration: 1.6, ease: "easeOut" }}
              >
                <div className="flex h-full items-center justify-center font-display text-lg font-bold text-crimson">?</div>
              </motion.div>
              <motion.div animate={{ rotate: [0, -2, 2, -1, 0] }} transition={{ duration: 0.8, repeat: 1 }}>
                <ChristmasHat width={240} />
              </motion.div>
              <p className="mt-1 font-display text-2xl font-bold text-evergreen">Pulling your slip…</p>
            </motion.div>
          )}

          {phase === "reveal" && match && (
            <motion.div key="reveal" className="relative">
              <Confetti />
              <MatchCard match={match} />
              <p className="mt-3 text-center text-sm text-cocoa/70">Shh… keep it a secret! 🤫</p>
              <button
                type="button"
                className="btn-green mt-3 w-full text-lg"
                onClick={() => {
                  onRevealed(participant.id);
                  onClose();
                }}
              >
                Got it!
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
