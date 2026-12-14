import type { PublicHat } from "@/lib/types";
import { getStore, toPublic } from "@/lib/server/store";
import { codeFrom, error, handleError, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Public room state. Never includes PINs, wishlists or assignments. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const code = await codeFrom(params);
    if (!code) return error("That hat code doesn't look right.", 400);
    const store = getStore();
    const hat = await store.getHat(code);
    if (!hat) return error("We couldn't find that hat.", 404);
    const participants = await store.listParticipants(code);
    const body: PublicHat = {
      code: hat.code,
      status: hat.status,
      budget: hat.budget,
      participants: participants.map(toPublic),
    };
    return json(body);
  } catch (err) {
    return handleError(err);
  }
}
