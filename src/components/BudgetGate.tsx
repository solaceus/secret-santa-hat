"use client";

import { AnimatePresence, motion } from "framer-motion";
import BudgetWheel from "./BudgetWheel";
import { useBudget } from "./Providers";

/** Shows the budget wheel until it has been spun once on this device. */
export default function BudgetGate({ children }: { children: React.ReactNode }) {
  const { ready, spun, markSpun } = useBudget();
  if (!ready) return <div className="min-h-[60vh]" />;
  return (
    <AnimatePresence mode="wait">
      {spun ? (
        <motion.div key="app" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          {children}
        </motion.div>
      ) : (
        <motion.div key="wheel" exit={{ opacity: 0, scale: 0.95 }}>
          <BudgetWheel onContinue={markSpun} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
