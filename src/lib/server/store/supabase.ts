import { createClient } from "@supabase/supabase-js";
import type { HatRow, ParticipantRow } from "@/lib/types";
import type { LockResult, Store } from "./types";

/**
 * Supabase-backed store. Uses the service role key on the server only; the tables have
 * RLS enabled with no public policies, so the browser can never read PINs or assignments.
 */
export function createSupabaseStore(url: string, serviceKey: string): Store {
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  const fail = (what: string, error: { message: string } | null) => {
    if (error) throw new Error(`Supabase ${what} failed: ${error.message}`);
  };

  return {
    kind: "supabase",

    async createHat(hat) {
      const { error } = await db.from("hats").insert(hat);
      fail("createHat", error);
    },

    async getHat(code) {
      const { data, error } = await db.from("hats").select("*").eq("code", code).maybeSingle();
      fail("getHat", error);
      return (data as HatRow | null) ?? null;
    },

    async listParticipants(code) {
      const { data, error } = await db
        .from("participants")
        .select("*")
        .eq("hat_code", code)
        .order("created_at", { ascending: true });
      fail("listParticipants", error);
      return (data as ParticipantRow[]) ?? [];
    },

    async getParticipant(code, id) {
      const { data, error } = await db
        .from("participants")
        .select("*")
        .eq("hat_code", code)
        .eq("id", id)
        .maybeSingle();
      fail("getParticipant", error);
      return (data as ParticipantRow | null) ?? null;
    },

    async addParticipant(p) {
      const hat = await this.getHat(p.hat_code);
      if (hat?.status !== "open") return false;
      const { error } = await db.from("participants").insert(p);
      fail("addParticipant", error);
      return true;
    },

    async updateParticipant(id, patch) {
      const { error } = await db.from("participants").update(patch).eq("id", id);
      fail("updateParticipant", error);
    },

    async lockHat(code, minParticipants, assign): Promise<LockResult> {
      const hat = await this.getHat(code);
      if (!hat) return "not-found";
      if (hat.status === "locked") return "already-locked";
      if ((await this.listParticipants(code)).length < minParticipants) return "too-few";

      // Conditional flip: only one concurrent request can win the open -> locked transition.
      const { data: flipped, error } = await db
        .from("hats")
        .update({ status: "locked" })
        .eq("code", code)
        .eq("status", "open")
        .select("code");
      fail("lockHat", error);
      if (!flipped?.length) return "already-locked";

      try {
        // Re-read after locking so a last-second joiner is included.
        const people = await this.listParticipants(code);
        const pairs = assign(people);
        await Promise.all(
          people.map((p) => this.updateParticipant(p.id, { assigned_to: pairs.get(p.id) ?? null })),
        );
        return "locked";
      } catch (err) {
        await db.from("participants").update({ assigned_to: null }).eq("hat_code", code);
        await db.from("hats").update({ status: "open" }).eq("code", code);
        throw err;
      }
    },
  };
}
