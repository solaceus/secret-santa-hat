"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const SPUN_KEY = "ss-budget-spun";

interface BudgetState {
  /** false until localStorage has been read on the client */
  ready: boolean;
  spun: boolean;
  markSpun: () => void;
}

const BudgetContext = createContext<BudgetState>({ ready: false, spun: false, markSpun: () => {} });

export function Providers({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [spun, setSpun] = useState(false);

  useEffect(() => {
    setSpun(localStorage.getItem(SPUN_KEY) === "1");
    setReady(true);
  }, []);

  const markSpun = useCallback(() => {
    localStorage.setItem(SPUN_KEY, "1");
    setSpun(true);
  }, []);

  return <BudgetContext.Provider value={{ ready, spun, markSpun }}>{children}</BudgetContext.Provider>;
}

export const useBudget = () => useContext(BudgetContext);
