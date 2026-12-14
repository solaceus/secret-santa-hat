import type { Metadata } from "next";
import BudgetGate from "@/components/BudgetGate";
import HatRoom from "@/components/HatRoom";

export const metadata: Metadata = {
  title: "You're invited to a Secret Santa Hat!",
  description: "Build your avatar, drop your name in the hat, and draw your Secret Santa match. $3 budget!",
};

export default async function HatPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <BudgetGate>
      <HatRoom code={code.toUpperCase()} />
    </BudgetGate>
  );
}
