import type { MatchReveal } from "@/lib/types";
import { getStore } from "@/lib/server/store";
import { isValidPin, verifyPin } from "@/lib/server/security";
import { codeFrom, error, handleError, json, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

const MAX_TRIES = 5;
const COOLDOWN_MS = 5 * 60 * 1000;

/**
 * Draw (or re-peek at) your slip. Requires your own participant id + PIN and only ever
 * returns that one person's match. Repeated wrong PINs trigger a 5-minute cooldown.
 */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const code = await codeFrom(params);
    if (!code) return error("That hat code doesn't look right.", 400);
    const { participantId, pin } = await readJson(req);
    if (typeof participantId !== "string") return error("Pick your name first.", 400);
    if (!isValidPin(pin)) return error("Enter your 4-digit PIN.", 400);

    const store = getStore();
    const hat = await store.getHat(code);
    if (!hat) return error("We couldn't find that hat.", 404);
    if (hat.status !== "locked") return error("The host hasn't locked the hat yet. Hang tight!", 409);

    const me = await store.getParticipant(code, participantId);
    if (!me) return error("We couldn't find you in this hat.", 404);

    if (me.locked_until && Date.parse(me.locked_until) > Date.now()) {
      const secs = Math.ceil((Date.parse(me.locked_until) - Date.now()) / 1000);
      return error(`Too many wrong guesses. The elves locked this slip for ${Math.ceil(secs / 60)} min.`, 429, {
        retryAfter: secs,
      });
    }

    if (!verifyPin(pin, me.pin_hash)) {
      const failed = me.failed_attempts + 1;
      const lock = failed % MAX_TRIES === 0;
      await store.updateParticipant(me.id, {
        failed_attempts: failed,
        locked_until: lock ? new Date(Date.now() + COOLDOWN_MS).toISOString() : me.locked_until,
      });
      return error(
        lock ? "Too many wrong guesses. Try again in 5 minutes." : "That PIN doesn't match. Try again!",
        lock ? 429 : 401,
        { attemptsLeft: lock ? 0 : MAX_TRIES - (failed % MAX_TRIES) },
      );
    }

    if (!me.assigned_to) return error("Your slip is still being shuffled. Try again in a moment.", 409);
    const match = await store.getParticipant(code, me.assigned_to);
    if (!match) return error("Your slip got lost in the snow. Ask the host for help.", 500);

    await store.updateParticipant(me.id, { has_drawn: true, failed_attempts: 0, locked_until: null });

    const reveal: MatchReveal = {
      name: match.name,
      avatar: match.avatar,
      wishlist: match.wishlist,
      budget: hat.budget,
    };
    return json({ match: reveal });
  } catch (err) {
    return handleError(err);
  }
}
