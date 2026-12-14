"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MatchReveal, PublicParticipant } from "@/lib/types";
import Avatar from "./Avatar";
import { CandyCorners, Holly } from "./Decor";
import { drawMatch, MatchCard, PinInput } from "./DrawFlow";

/** "Thanks for participating" card with a PIN-protected, collapsible re-peek. */
export default function ClosingCard({ code, me }: { code: string; me: PublicParticipant }) {
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [match, setMatch] = useState<MatchReveal | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const peek = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return setErr("Enter your 4-digit PIN.");
    setBusy(true);
    setErr(null);
    try {
      setMatch(await drawMatch(code, me.id, pin));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = () => {
    setOpen((o) => !o);
    // Hide the match again whenever the card is collapsed.
    setMatch(null);
    setPin("");
    setErr(null);
  };

  return (
    <motion.section
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="paper relative mx-auto w-full max-w-md rounded-3xl px-5 pb-5 pt-7 text-center"
    >
      <CandyCorners />
      <Holly className="mx-auto" size={64} />
      <div className="mx-auto mt-2 w-fit">
        <Avatar config={me.avatar} size={84} />
      </div>
      <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-crimson">Thanks for participating, {me.name}!</h2>
      <p className="mt-2 text-cocoa/80">
        Keep your match a secret—see you soon on gift day! <span aria-hidden>🎄</span>
      </p>

      <div className="mt-5 overflow-hidden rounded-2xl border-2 border-snow-deep bg-white/70 text-left">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="flex w-full items-center justify-between px-4 py-3 font-bold text-evergreen"
        >
          <span>🔒 Peek at my match again</span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} aria-hidden>
            ▾
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4" style={{ perspective: 900 }}>
                {match ? (
                  <>
                    <MatchCard match={match} />
                    <button type="button" onClick={toggle} className="btn-ghost mt-3 w-full">
                      Hide it again
                    </button>
                  </>
                ) : (
                  <form onSubmit={peek} className="text-center">
                    <p className="mb-3 text-sm text-cocoa/70">Forgot who you drew? Enter your PIN.</p>
                    <PinInput value={pin} onChange={setPin} />
                    {err && <p className="mt-3 rounded-xl bg-crimson/10 px-3 py-2 text-sm font-semibold text-crimson">{err}</p>}
                    <button type="submit" disabled={busy} className="btn-green mt-4 w-full disabled:opacity-60">
                      {busy ? "Unfolding…" : "Show my match"}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
