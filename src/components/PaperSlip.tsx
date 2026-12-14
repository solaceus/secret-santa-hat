import type { AvatarConfig } from "@/lib/avatar";
import Avatar from "./Avatar";

/** A folded cream paper slip "stamped" with a mini avatar and a name. */
export default function PaperSlip({ name, avatar, className }: { name: string; avatar: AvatarConfig; className?: string }) {
  return (
    <div className={`paper relative flex w-48 items-center gap-3 rounded-md px-3 py-3 ${className ?? ""}`}>
      <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-cocoa/10" />
      <div className="pointer-events-none absolute right-0 top-0 h-5 w-5 bg-gradient-to-bl from-snow-deep to-transparent" />
      <div className="shrink-0 rounded-full border-2 border-dashed border-crimson/60 p-0.5">
        <Avatar config={avatar} size={44} />
      </div>
      <span className="truncate font-display text-xl font-bold text-cocoa">{name}</span>
    </div>
  );
}
