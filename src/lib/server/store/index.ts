import "server-only";
import type { ParticipantRow, PublicParticipant } from "@/lib/types";
import { createLocalStore } from "./local";
import { createSupabaseStore } from "./supabase";
import type { Store } from "./types";

let store: Store | null = null;

export function getStore(): Store {
  if (store) return store;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url && key ? createSupabaseStore(url, key) : createLocalStore();
  return store;
}

/** The only shape of a participant that ever leaves the server in room listings. */
export function toPublic(p: ParticipantRow): PublicParticipant {
  return { id: p.id, name: p.name, avatar: p.avatar, hasDrawn: p.has_drawn };
}

export type { Store };
