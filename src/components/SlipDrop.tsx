"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import type { AvatarConfig } from "@/lib/avatar";
import { musicBox } from "@/lib/music";
import ChristmasHat from "./ChristmasHat";
import PaperSlip from "./PaperSlip";

/** Full-screen moment: a folded slip with your avatar floats down and drops into the hat. */
export default function SlipDrop({ name, avatar, onDone }: { name: string; avatar: AvatarConfig; onDone: () => void }) {
  useEffect(() => {
    const sparkle = setTimeout(() => musicBox?.sparkle(), 2000);
    const done = setTimeout(onDone, 3600);
    return () => {
      clearTimeout(sparkle);
      clearTimeout(done);
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-evergreen-dark/70 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onDone}
    >
      <div className="relative flex h-[520px] w-full max-w-sm flex-col items-center justify-end pb-10">
        <motion.div
          className="absolute left-1/2 top-0 z-10 -ml-24"
          initial={{ y: -40, rotate: -14, scale: 1, opacity: 0 }}
          animate={{
            y: [-40, 80, 180, 268],
            x: [0, 22, -10, 0],
            rotate: [-14, 9, -5, 0],
            scale: [1, 1, 0.8, 0.3],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: 2.1, times: [0, 0.3, 0.7, 1], ease: "easeInOut" }}
        >
          <PaperSlip name={name} avatar={avatar} />
        </motion.div>

        <motion.div
          animate={{ scale: [1, 1, 1.08, 0.96, 1], rotate: [0, 0, -3, 2, 0] }}
          transition={{ duration: 2.8, times: [0, 0.72, 0.8, 0.9, 1] }}
        >
          <ChristmasHat width={280} />
        </motion.div>

        <motion.p
          className="mt-2 font-display text-3xl font-bold text-snow drop-shadow"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2 }}
        >
          Your slip is in the hat!
        </motion.p>
      </div>
    </motion.div>
  );
}
