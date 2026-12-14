"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { HatStatus, PublicParticipant } from "@/lib/types";
import Avatar from "./Avatar";

function StatusBadge({ status, drawn }: { status: HatStatus; drawn: boolean }) {
  if (status === "open")
    return <span className="badge bg-evergreen text-snow">In the Hat</span>;
  return drawn ? (
    <span className="badge bg-gold text-cocoa">
      <svg viewBox="0 0 16 16" width={12} height={12} aria-hidden>
        <path d="M3 8.5 6.5 12 13 4.5" stroke="currentColor" strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Drawn!
    </span>
  ) : (
    <span className="badge bg-crimson/10 text-crimson">Waiting to draw…</span>
  );
}

export default function Lobby({
  participants,
  status,
  meId,
  onSelect,
}: {
  participants: PublicParticipant[];
  status: HatStatus;
  meId: string | null;
  onSelect?: (p: PublicParticipant) => void;
}) {
  if (!participants.length)
    return <p className="py-6 text-center text-cocoa/60">The hat is empty… be the first to drop in a slip!</p>;

  const clickable = status === "locked" && !!onSelect;

  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
      <AnimatePresence initial={false}>
        {participants.map((p, i) => (
          <motion.li
            key={p.id}
            layout
            initial={{ scale: 0.4, opacity: 0, y: -30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onSelect?.(p)}
              className={`paper group relative flex w-full flex-col items-center rounded-2xl px-1.5 pb-2.5 pt-3 transition ${
                clickable ? "cursor-pointer hover:-translate-y-1 hover:shadow-lg active:translate-y-0" : "cursor-default"
              } ${p.id === meId ? "ring-2 ring-gold" : ""}`}
            >
              {p.id === meId && (
                <span className="absolute -top-2 right-1 rounded-full bg-gold px-2 text-[10px] font-extrabold uppercase text-cocoa">You</span>
              )}
              <motion.div
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.6 + (i % 4) * 0.4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Avatar config={p.avatar} size={68} title={p.name} />
              </motion.div>
              <span className="mt-1.5 w-full truncate px-1 text-center font-display text-lg font-bold leading-tight text-cocoa">
                {p.name}
              </span>
              <StatusBadge status={status} drawn={p.hasDrawn} />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
