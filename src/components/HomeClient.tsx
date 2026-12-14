"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ChristmasHat from "./ChristmasHat";
import { CandyCorners } from "./Decor";

export default function HomeClient() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");

  const create = async () => {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/hats", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't create a hat.");
      localStorage.setItem(`ss-host-${data.code}`, data.hostToken);
      router.push(`/hat/${data.code}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code) router.push(`/hat/${code}`);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 pb-16 text-center">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120 }}
      >
        <motion.div animate={{ rotate: [0, -2, 2, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}>
          <ChristmasHat width={300} />
        </motion.div>
      </motion.div>

      <h1 className="mt-2 font-display text-5xl font-bold leading-none text-crimson">Secret Santa Hat</h1>
      <p className="mt-3 text-cocoa/80">
        Build a festive avatar, drop your name in the hat, and draw a friend to gift —{" "}
        <b className="text-evergreen">all for three whole dollars.</b>
      </p>

      <div className="paper relative mt-8 w-full rounded-3xl px-5 pb-6 pt-8">
        <CandyCorners />
        <button type="button" onClick={create} disabled={busy} className="btn-primary w-full text-xl disabled:opacity-60">
          {busy ? "Knitting your hat…" : "🎅 Create a Christmas Hat"}
        </button>
        <p className="mt-2 text-xs text-cocoa/60">You&apos;ll be the host and get a link to share.</p>
        {err && <p className="mt-3 text-sm font-semibold text-crimson">{err}</p>}

        <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-cocoa/40">
          <span className="h-px flex-1 bg-cocoa/15" /> or join one <span className="h-px flex-1 bg-cocoa/15" />
        </div>

        <form onSubmit={join} className="flex gap-2">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Hat code"
            maxLength={10}
            className="field flex-1 text-center font-mono text-lg uppercase tracking-widest"
            aria-label="Hat code"
          />
          <button type="submit" className="btn-green px-5">
            Join
          </button>
        </form>
      </div>
    </div>
  );
}
