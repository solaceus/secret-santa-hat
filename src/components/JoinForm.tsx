"use client";

import { useEffect, useState } from "react";
import { randomAvatar, DEFAULT_AVATAR, type AvatarConfig } from "@/lib/avatar";
import type { PublicParticipant } from "@/lib/types";
import AvatarBuilder from "./AvatarBuilder";
import { CandyCorners } from "./Decor";

export default function JoinForm({
  code,
  onJoined,
}: {
  code: string;
  onJoined: (p: PublicParticipant) => void;
}) {
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR);
  const [name, setName] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Start everyone with a fun random look (client-only to avoid hydration mismatch).
  useEffect(() => setAvatar(randomAvatar()), []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!name.trim()) return setErr("What should we write on your slip?");
    if (!/^\d{4}$/.test(pin)) return setErr("Pick a 4-digit PIN so nobody can peek at your draw.");
    setBusy(true);
    try {
      const res = await fetch(`/api/hats/${code}/participants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, wishlist, pin, avatar }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't add your slip.");
      onJoined(data.participant as PublicParticipant);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="paper relative mx-auto w-full max-w-lg rounded-3xl p-4 pt-6 sm:p-6">
      <CandyCorners />
      <h2 className="text-center font-display text-3xl font-bold text-evergreen">Make your slip</h2>
      <p className="mb-4 text-center text-sm text-cocoa/70">Build your festive look, then drop your name in the hat.</p>

      <AvatarBuilder value={avatar} onChange={setAvatar} />

      <div className="mt-5 space-y-4">
        <label className="block">
          <span className="field-label">Your name</span>
          <input
            className="field"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
            placeholder="e.g. Holly"
            autoComplete="given-name"
          />
        </label>

        <label className="block">
          <span className="field-label">Wishlist / hint for your Santa</span>
          <textarea
            className="field min-h-[88px] resize-y"
            value={wishlist}
            onChange={(e) => setWishlist(e.target.value)}
            maxLength={300}
            placeholder="A faint idea of what you'd love for under $3: fuzzy socks, peppermint anything, a tiny cactus…"
          />
          <span className="mt-1 block text-right text-xs text-cocoa/50">{wishlist.length}/300</span>
        </label>

        <label className="block">
          <span className="field-label">Secret 4-digit PIN</span>
          <input
            className="field w-40 text-center font-mono text-2xl tracking-[0.5em]"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            placeholder="••••"
            autoComplete="off"
            type="password"
          />
          <span className="mt-1 block text-xs text-cocoa/60">You&apos;ll need this to draw your match. Don&apos;t forget it!</span>
        </label>
      </div>

      {err && <p className="mt-4 rounded-xl bg-crimson/10 px-3 py-2 text-sm font-semibold text-crimson">{err}</p>}

      <button type="submit" disabled={busy} className="btn-primary mt-5 w-full text-lg disabled:opacity-60">
        {busy ? "Folding your slip…" : "Drop my slip in the hat 🎩"}
      </button>
    </form>
  );
}
