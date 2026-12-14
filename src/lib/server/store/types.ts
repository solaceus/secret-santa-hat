import type { HatRow, ParticipantRow } from "@/lib/types";

export type LockResult = "locked" | "already-locked" | "too-few" | "not-found";

export interface Store {
  readonly kind: "supabase" | "local";
  createHat(hat: HatRow): Promise<void>;
  getHat(code: string): Promise<HatRow | null>;
  listParticipants(code: string): Promise<ParticipantRow[]>;
  getParticipant(code: string, id: string): Promise<ParticipantRow | null>;
  /** Inserts only while the hat is still open; returns false if it was locked meanwhile. */
  addParticipant(p: ParticipantRow): Promise<boolean>;
  updateParticipant(id: string, patch: Partial<ParticipantRow>): Promise<void>;
  /**
   * Flip the hat to locked and save assignments produced by `assign`.
   * `assign` receives the final participant list and returns giver -> receiver.
   */
  lockHat(
    code: string,
    minParticipants: number,
    assign: (participants: ParticipantRow[]) => Map<string, string>,
  ): Promise<LockResult>;
}
