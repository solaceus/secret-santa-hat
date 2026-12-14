import { MIN_PARTICIPANTS } from "@/lib/types";
import { getStore } from "@/lib/server/store";
import { derange } from "@/lib/server/derangement";
import { safeEqualHex, sha256 } from "@/lib/server/security";
import { codeFrom, error, handleError, json, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Host-only: lock the hat and run the server-side derangement. Returns no assignments. */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const code = await codeFrom(params);
    if (!code) return error("That hat code doesn't look right.", 400);
    const { hostToken } = await readJson(req);

    const store = getStore();
    const hat = await store.getHat(code);
    if (!hat) return error("We couldn't find that hat.", 404);
    if (typeof hostToken !== "string" || !safeEqualHex(sha256(hostToken), hat.host_token_hash)) {
      return error("Only the host can lock this hat.", 403);
    }

    const result = await store.lockHat(code, MIN_PARTICIPANTS, (people) => derange(people.map((p) => p.id)));
    switch (result) {
      case "locked":
        return json({ ok: true });
      case "already-locked":
        return json({ ok: true, alreadyLocked: true });
      case "too-few":
        return error(`You need at least ${MIN_PARTICIPANTS} slips in the hat to shuffle.`, 409);
      default:
        return error("We couldn't find that hat.", 404);
    }
  } catch (err) {
    return handleError(err);
  }
}
