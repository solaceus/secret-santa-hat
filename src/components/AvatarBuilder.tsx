"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  EXPRESSIONS,
  EYE_COLORS,
  EYE_COLOR_NAMES,
  FACIAL_HAIR,
  GLASSES,
  HAIR_COLORS,
  HAIR_COLOR_NAMES,
  HAIR_STYLES,
  HEADWEAR,
  SKIN_NAMES,
  SKIN_TONES,
  randomAvatar,
  type AvatarConfig,
} from "@/lib/avatar";
import Avatar from "./Avatar";

type TabKey = "skin" | "eyes" | "hair" | "glasses" | "facial" | "headwear";

function TabIcon({ tab }: { tab: TabKey }) {
  const s = { stroke: "currentColor", strokeWidth: 2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden>
      {tab === "skin" && (
        <>
          <path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15.5 15H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9z" {...s} />
          <circle cx={7.5} cy={11} r={1.4} fill="currentColor" />
          <circle cx={10.5} cy={7} r={1.4} fill="currentColor" />
          <circle cx={15} cy={7.5} r={1.4} fill="currentColor" />
        </>
      )}
      {tab === "eyes" && (
        <>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" {...s} />
          <circle cx={12} cy={12} r={3} fill="currentColor" />
        </>
      )}
      {tab === "hair" && <path d="M4 18c0-9 3-14 8-14s8 5 8 14M8 18c0-6 1-9 4-10M16 18c0-6-1-9-4-10" {...s} />}
      {tab === "glasses" && (
        <>
          <circle cx={6.5} cy={13} r={4} {...s} />
          <circle cx={17.5} cy={13} r={4} {...s} />
          <path d="M10.5 13h3M2.5 12 1 9M21.5 12 23 9" {...s} />
        </>
      )}
      {tab === "facial" && <path d="M3 13c2 2 5 2 6 0 1-1.5 2-2 3-2s2 .5 3 2c1 2 4 2 6 0-1 4-5 5-7 3-1-.8-1.5-1-2-1s-1 .2-2 1c-2 2-6 1-7-3z" fill="currentColor" />}
      {tab === "headwear" && (
        <>
          <path d="M4 17 Q7 5 15 5 Q20 6 20 13" {...s} />
          <rect x={3} y={16} width={16} height={4} rx={2} fill="currentColor" />
          <circle cx={20} cy={14.5} r={2} fill="currentColor" />
        </>
      )}
    </svg>
  );
}

const TABS: { key: TabKey; label: string }[] = [
  { key: "skin", label: "Skin" },
  { key: "eyes", label: "Eyes" },
  { key: "hair", label: "Hair" },
  { key: "glasses", label: "Glasses" },
  { key: "facial", label: "Facial hair" },
  { key: "headwear", label: "Headwear" },
];

function Swatches({
  colors,
  names,
  value,
  onPick,
  label,
}: {
  colors: readonly string[];
  names: readonly string[];
  value: number;
  onPick: (i: number) => void;
  label: string;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-cocoa/60">{label}</p>
      <div className="flex justify-between gap-2">
        {colors.map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => onPick(i)}
            aria-label={names[i]}
            aria-pressed={value === i}
            title={names[i]}
            className={`h-11 w-11 rounded-full border-4 shadow-sm transition active:scale-90 ${
              value === i ? "scale-110 border-gold ring-2 ring-gold/40" : "border-white"
            }`}
            style={{ background: c }}
          />
        ))}
      </div>
    </div>
  );
}

function OptionTiles({
  base,
  field,
  names,
  value,
  onPick,
  label,
  crop = "full",
}: {
  crop?: "full" | "face" | "lower" | "top";
  base: AvatarConfig;
  field: keyof AvatarConfig;
  names: readonly string[];
  value: number;
  onPick: (i: number) => void;
  label?: string;
}) {
  return (
    <div>
      {label && <p className="mb-2 text-xs font-bold uppercase tracking-wider text-cocoa/60">{label}</p>}
      <div className="grid grid-cols-5 gap-1.5">
        {names.map((n, i) => (
          <button
            key={n}
            type="button"
            onClick={() => onPick(i)}
            aria-pressed={value === i}
            className={`flex flex-col items-center rounded-2xl border-2 bg-white p-1 pb-1.5 transition active:scale-95 ${
              value === i ? "border-gold bg-gold-light/30 shadow-[0_3px_0_0_#A8871F]" : "border-snow-deep shadow-[0_3px_0_0_#E8DCC4]"
            }`}
          >
            <Avatar config={{ ...base, [field]: i }} size={52} background={false} crop={crop} />
            <span className="mt-0.5 text-center text-[10px] font-bold leading-tight text-cocoa/80">{n}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Duolingo-style "Edit Avatar": big live preview on top, icon tabs + 5-option pickers below. */
export default function AvatarBuilder({ value, onChange }: { value: AvatarConfig; onChange: (c: AvatarConfig) => void }) {
  const [tab, setTab] = useState<TabKey>("skin");
  const set = (field: keyof AvatarConfig) => (i: number) => onChange({ ...value, [field]: i });

  return (
    <div className="overflow-hidden rounded-3xl border-2 border-snow-deep bg-white">
      {/* top half: live preview */}
      <div className="relative flex flex-col items-center bg-gradient-to-b from-evergreen to-evergreen-light px-4 pb-4 pt-5">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(#fff_1.2px,transparent_1.2px)] [background-size:18px_18px]" />
        <motion.div key={JSON.stringify(value)} initial={{ scale: 0.94 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 15 }}>
          <Avatar config={value} size={172} className="drop-shadow-lg" title="Your avatar preview" />
        </motion.div>
        <button
          type="button"
          onClick={() => onChange(randomAvatar())}
          className="relative mt-3 flex items-center gap-2 rounded-full border-2 border-white/80 bg-white/95 px-4 py-1.5 text-sm font-extrabold text-evergreen shadow-pop active:translate-y-0.5"
        >
          <span aria-hidden>🎲</span> Randomize
        </button>
      </div>

      {/* bottom half: tabs */}
      <div className="flex justify-between border-b-2 border-snow-deep bg-snow px-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            aria-label={t.label}
            title={t.label}
            onClick={() => setTab(t.key)}
            className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 transition ${
              tab === t.key ? "text-crimson" : "text-cocoa/45 hover:text-cocoa/70"
            }`}
          >
            <TabIcon tab={t.key} />
            <span className="hidden text-[10px] font-bold sm:block">{t.label}</span>
            {tab === t.key && <motion.span layoutId="avatar-tab" className="absolute inset-x-2 -bottom-0.5 h-1 rounded-full bg-crimson" />}
          </button>
        ))}
      </div>

      <div className="min-h-[190px] p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.15 }}
            className="space-y-4"
          >
            {tab === "skin" && <Swatches label="Skin tone" colors={SKIN_TONES} names={SKIN_NAMES} value={value.skin} onPick={set("skin")} />}
            {tab === "eyes" && (
              <>
                <Swatches label="Eye color" colors={EYE_COLORS} names={EYE_COLOR_NAMES} value={value.eyeColor} onPick={set("eyeColor")} />
                <OptionTiles label="Expression" crop="face" base={{ ...value, glasses: 0 }} field="expression" names={EXPRESSIONS} value={value.expression} onPick={set("expression")} />
              </>
            )}
            {tab === "hair" && (
              <>
                <Swatches label="Hair color" colors={HAIR_COLORS} names={HAIR_COLOR_NAMES} value={value.hairColor} onPick={set("hairColor")} />
                <OptionTiles label="Hairstyle" base={{ ...value, headwear: 0 }} field="hairStyle" names={HAIR_STYLES} value={value.hairStyle} onPick={set("hairStyle")} />
              </>
            )}
            {tab === "glasses" && <OptionTiles label="Glasses" crop="face" base={value} field="glasses" names={GLASSES} value={value.glasses} onPick={set("glasses")} />}
            {tab === "facial" && <OptionTiles label="Facial hair" crop="lower" base={value} field="facialHair" names={FACIAL_HAIR} value={value.facialHair} onPick={set("facialHair")} />}
            {tab === "headwear" && <OptionTiles label="Headwear" crop="top" base={value} field="headwear" names={HEADWEAR} value={value.headwear} onPick={set("headwear")} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
