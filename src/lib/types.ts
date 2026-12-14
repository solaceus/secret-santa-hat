import type { AvatarConfig } from "./avatar";

export type HatStatus = "open" | "locked";

/** Stored hat row (server only). */
export interface HatRow {
  code: string;
  host_token_hash: string;
  status: HatStatus;
  budget: number;
  created_at: string;
}

/** Stored participant row (server only). Never send this to the browser. */
export interface ParticipantRow {
  id: string;
  hat_code: string;
  name: string;
  wishlist: string;
  pin_hash: string;
  avatar: AvatarConfig;
  assigned_to: string | null;
  has_drawn: boolean;
  failed_attempts: number;
  locked_until: string | null;
  created_at: string;
}

/** What everyone in the room may see about a participant. */
export interface PublicParticipant {
  id: string;
  name: string;
  avatar: AvatarConfig;
  hasDrawn: boolean;
}

export interface PublicHat {
  code: string;
  status: HatStatus;
  budget: number;
  participants: PublicParticipant[];
}

/** Returned only to the person who drew, after a correct PIN. */
export interface MatchReveal {
  name: string;
  avatar: AvatarConfig;
  wishlist: string;
  budget: number;
}

export const BUDGET = 3;
export const MIN_PARTICIPANTS = 3;
export const MAX_PARTICIPANTS = 60;
