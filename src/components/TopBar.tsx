"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { MUSIC_PREF_KEY, musicBox } from "@/lib/music";
import { useBudget } from "./Providers";

export function BudgetBadge() {
  const { spun } = useBudget();
  return (
    <motion.div
      key={spun ? "set" : "unset"}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex items-center gap-1.5 rounded-full border-2 border-gold-dark bg-gradient-to-b from-gold-light to-gold px-3 py-1 text-sm font-extrabold text-cocoa shadow-pop"
      title="Gift budget"
    >
      <span aria-hidden>🎁</span>
      {spun ? "$3 Budget" : "Budget: ???"}
    </motion.div>
  );
}

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden>
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      {on ? (
        <g stroke="currentColor" strokeWidth={2} fill="none" strokeLinecap="round">
          <path d="M16 9.5a3.5 3.5 0 0 1 0 5" />
          <path d="M18.5 7a7 7 0 0 1 0 10" />
        </g>
      ) : (
        <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      )}
    </svg>
  );
}

export function MusicToggle() {
  const [on, setOn] = useState(true);
  const started = useRef(false);

  useEffect(() => {
    setOn(localStorage.getItem(MUSIC_PREF_KEY) !== "off");
    // Browsers block autoplay; begin on the first interaction anywhere (e.g. "Spin").
    const first = (e: Event) => {
      if (started.current) return;
      started.current = true;
      cleanup();
      // Let the toggle button handle its own click instead of starting then stopping.
      if ((e.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) return;
      if (localStorage.getItem(MUSIC_PREF_KEY) !== "off") void musicBox.start();
    };
    const cleanup = () => {
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("keydown", first);
    };
    window.addEventListener("pointerdown", first);
    window.addEventListener("keydown", first);
    return cleanup;
  }, []);

  const toggle = () => {
    started.current = true;
    // If the preference is "on" but nothing is playing yet (no interaction so far),
    // the first click starts the music rather than switching it off.
    const turnOn = on ? !musicBox.playing : true;
    setOn(turnOn);
    localStorage.setItem(MUSIC_PREF_KEY, turnOn ? "on" : "off");
    if (turnOn) void musicBox.start();
    else musicBox.stop();
  };

  return (
    <button
      type="button"
      data-music-toggle
      onClick={toggle}
      aria-pressed={on}
      className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-bold shadow-pop transition active:translate-y-0.5 ${
        on ? "border-evergreen-dark bg-evergreen text-snow" : "border-cocoa/30 bg-snow text-cocoa"
      }`}
    >
      <SpeakerIcon on={on} />
      Music: {on ? "On" : "Off"}
    </button>
  );
}

export default function TopBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-snow/80 shadow-[0_6px_16px_-12px_rgba(74,44,23,0.4)] backdrop-blur-md">
      <div className="candy-stripe h-2.5 w-full" />
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2">
        <div className="flex items-center gap-2">
          <Link href="/" className="font-display text-2xl font-bold text-crimson drop-shadow-sm" aria-label="Secret Santa Hat home">
            <span className="sm:hidden" aria-hidden>🎅</span>
            <span className="hidden sm:inline">Secret Santa Hat</span>
          </Link>
          <BudgetBadge />
        </div>
        <MusicToggle />
      </div>
    </header>
  );
}
