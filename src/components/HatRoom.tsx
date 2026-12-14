"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { AvatarConfig } from "@/lib/avatar";
import { MIN_PARTICIPANTS, type PublicHat, type PublicParticipant } from "@/lib/types";
import Avatar from "./Avatar";
import ChristmasHat from "./ChristmasHat";
import ClosingCard from "./ClosingCard";
import { CandyCorners } from "./Decor";
import DrawFlow from "./DrawFlow";
import JoinForm from "./JoinForm";
import Lobby from "./Lobby";
import SlipDrop from "./SlipDrop";

const POLL_MS = 3000;
const meKey = (code: string) => `ss-me-${code}`;
const hostKey = (code: string) => `ss-host-${code}`;
const revealedKey = (code: string) => `ss-revealed-${code}`;

function InviteButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const url = `${window.location.origin}/hat/${code}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this invite link:", url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" onClick={copy} className="btn-gold text-sm">
      {copied ? "✓ Link copied!" : "🔗 Copy Invite Link"}
    </button>
  );
}

export default function HatRoom({ code }: { code: string }) {
  const [hat, setHat] = useState<PublicHat | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [meId, setMeId] = useState<string | null>(null);
  const [hostToken, setHostToken] = useState<string | null>(null);
  const [revealedId, setRevealedId] = useState<string | null>(null);
  const [dropping, setDropping] = useState<{ name: string; avatar: AvatarConfig } | null>(null);
  const [drawing, setDrawing] = useState<PublicParticipant | null>(null);
  const [locking, setLocking] = useState(false);
  const [lockError, setLockError] = useState<string | null>(null);

  useEffect(() => {
    setMeId(localStorage.getItem(meKey(code)));
    setHostToken(localStorage.getItem(hostKey(code)));
    setRevealedId(localStorage.getItem(revealedKey(code)));
  }, [code]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/hats/${code}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error ?? "Couldn't load this hat.");
        return;
      }
      setLoadError(null);
      setHat(data as PublicHat);
    } catch {
      /* transient network blip: keep the last state and try again next tick */
    }
  }, [code]);

  // Short polling keeps the lobby live without exposing tables to the browser.
  useEffect(() => {
    void refresh();
    const id = setInterval(() => {
      if (!document.hidden) void refresh();
    }, POLL_MS);
    const onVisible = () => !document.hidden && void refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const onJoined = (p: PublicParticipant) => {
    localStorage.setItem(meKey(code), p.id);
    setMeId(p.id);
    setDropping({ name: p.name, avatar: p.avatar });
    setHat((h) => (h ? { ...h, participants: [...h.participants, p] } : h));
  };

  const finishDrop = useCallback(() => setDropping(null), []);

  const lock = async () => {
    if (!hostToken || !hat) return;
    if (!window.confirm(`Lock the hat with ${hat.participants.length} slips and shuffle? Nobody else can join after this.`)) return;
    setLocking(true);
    setLockError(null);
    try {
      const res = await fetch(`/api/hats/${code}/lock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't lock the hat.");
      await refresh();
    } catch (e) {
      setLockError((e as Error).message);
    } finally {
      setLocking(false);
    }
  };

  const onRevealed = (participantId: string) => {
    localStorage.setItem(revealedKey(code), participantId);
    localStorage.setItem(meKey(code), participantId);
    setRevealedId(participantId);
    setMeId(participantId);
    void refresh();
  };

  if (loadError && !hat)
    return (
      <div className="paper mx-auto mt-10 max-w-md rounded-3xl p-6 text-center">
        <ChristmasHat width={180} className="mx-auto opacity-60" />
        <h1 className="mt-3 font-display text-3xl font-bold text-crimson">Oh, snow!</h1>
        <p className="mt-1 text-cocoa/80">{loadError}</p>
        <Link href="/" className="btn-green mt-5 inline-block">
          Back to the start
        </Link>
      </div>
    );

  if (!hat)
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <motion.div animate={{ rotate: [0, -4, 4, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}>
          <ChristmasHat width={180} />
        </motion.div>
        <p className="mt-2 font-display text-2xl text-evergreen">Finding your hat…</p>
      </div>
    );

  const me = hat.participants.find((p) => p.id === meId) ?? null;
  const count = hat.participants.length;
  const isHost = !!hostToken;
  const locked = hat.status === "locked";
  const showClosing = locked && me && (revealedId === me.id || me.hasDrawn);
  const drawnCount = hat.participants.filter((p) => p.hasDrawn).length;

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-16">
      {/* header */}
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="rounded-full bg-evergreen/10 px-3 py-0.5 text-xs font-bold uppercase tracking-widest text-evergreen">
          Hat code · {hat.code}
        </p>
        <h1 className="font-display text-4xl font-bold text-crimson sm:text-5xl">
          {locked ? "Time to draw!" : "Fill the hat!"}
        </h1>
        <InviteButton code={hat.code} />
      </div>

      {/* hat centerpiece */}
      <section className="relative mx-auto mt-4 flex max-w-sm flex-col items-center">
        <motion.div key={count} initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 10 }}>
          <ChristmasHat width={290} />
        </motion.div>
        <motion.div
          key={`c${count}`}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="-mt-3 rounded-full border-2 border-gold bg-snow px-4 py-1 font-extrabold text-cocoa shadow-pop"
        >
          {locked
            ? `${drawnCount} of ${count} slips drawn`
            : `${count} ${count === 1 ? "slip" : "slips"} in the hat`}
        </motion.div>
      </section>

      {/* main action area */}
      <section className="mt-8">
        {!locked && !me && <JoinForm code={hat.code} onJoined={onJoined} />}

        {!locked && me && (
          <div className="paper relative mx-auto max-w-md rounded-3xl px-5 pb-5 pt-7 text-center">
            <CandyCorners />
            <Avatar config={me.avatar} size={84} className="mx-auto" />
            <h2 className="mt-2 font-display text-3xl font-bold text-evergreen">You&apos;re in the hat, {me.name}!</h2>
            <p className="mt-1 text-cocoa/75">
              Share the invite link with everyone. Once all the slips are in, the host will lock the hat and you can draw.
            </p>
          </div>
        )}

        {locked && showClosing && me && <ClosingCard code={hat.code} me={me} />}

        {locked && !showClosing && (
          <div className="paper relative mx-auto max-w-md rounded-3xl px-5 pb-5 pt-7 text-center">
            <CandyCorners />
            <h2 className="font-display text-3xl font-bold text-evergreen">The hat is locked & shuffled!</h2>
            <p className="mt-1 text-cocoa/75">
              {me ? (
                <>Tap <b>your avatar</b> below and enter your PIN to draw your slip.</>
              ) : (
                <>Find your name below, tap it, and enter your PIN to draw.</>
              )}
            </p>
          </div>
        )}

        {/* host controls */}
        {isHost && !locked && (
          <div className="mx-auto mt-6 max-w-md rounded-3xl border-2 border-dashed border-crimson/40 bg-crimson/5 p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-crimson">Host controls</p>
            <button
              type="button"
              onClick={lock}
              disabled={locking || count < MIN_PARTICIPANTS}
              className="btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {locking ? "Shuffling…" : "🔒 Lock Hat & Shuffle"}
            </button>
            <p className="mt-2 text-xs text-cocoa/60">
              {count < MIN_PARTICIPANTS
                ? `Needs at least ${MIN_PARTICIPANTS} slips (${MIN_PARTICIPANTS - count} more to go).`
                : "Everyone gets someone else — never themselves."}
            </p>
            {lockError && <p className="mt-2 text-sm font-semibold text-crimson">{lockError}</p>}
          </div>
        )}
      </section>

      {/* live lobby */}
      <section className="mt-10">
        <h2 className="mb-3 text-center font-display text-3xl font-bold text-evergreen">
          {locked ? "Who still needs to draw?" : "Around the hat"}
        </h2>
        <Lobby participants={hat.participants} status={hat.status} meId={meId} onSelect={locked ? setDrawing : undefined} />
      </section>

      <AnimatePresence>
        {dropping && <SlipDrop key="drop" name={dropping.name} avatar={dropping.avatar} onDone={finishDrop} />}
        {drawing && (
          <DrawFlow key="draw" code={hat.code} participant={drawing} onClose={() => setDrawing(null)} onRevealed={onRevealed} />
        )}
      </AnimatePresence>
    </div>
  );
}
