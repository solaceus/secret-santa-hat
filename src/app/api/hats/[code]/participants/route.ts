import { randomUUID } from "crypto";
import { sanitizeAvatar } from "@/lib/avatar";
import { MAX_PARTICIPANTS } from "@/lib/types";
import { getStore, toPublic } from "@/lib/server/store";
import { hashPin, isValidPin } from "@/lib/server/security";
import { codeFrom, error, handleError, json, readJson } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Drop a slip into the hat. */
export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const code = await codeFrom(params);
    if (!code) return error("That hat code doesn't look right.", 400);
    const body = await readJson(req);

    const name = String(body.name ?? "").trim().replace(/\s+/g, " ");
    const wishlist = String(body.wishlist ?? "").trim();
    const pin = body.pin;

    if (name.length < 1 || name.length > 30) return error("Please enter a name (up to 30 characters).", 400);
    if (wishlist.length > 300) return error("Keep your wishlist under 300 characters.", 400);
    if (!isValidPin(pin)) return error("Your PIN must be exactly 4 digits.", 400);

    const store = getStore();
    const hat = await store.getHat(code);
    if (!hat) return error("We couldn't find that hat.", 404);
    if (hat.status !== "open") return error("This hat is already locked — no more slips can go in.", 409);

    const existing = await store.listParticipants(code);
    if (existing.length >= MAX_PARTICIPANTS) return error("This hat is full!", 409);
    if (existing.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      return error(`Someone named "${name}" is already in the hat. Try adding an initial!`, 409);
    }

    const row = {
      id: randomUUID(),
      hat_code: code,
      name,
      wishlist,
      pin_hash: hashPin(pin),
      avatar: sanitizeAvatar(body.avatar),
      assigned_to: null,
      has_drawn: false,
      failed_attempts: 0,
      locked_until: null,
      created_at: new Date().toISOString(),
    };
    const added = await store.addParticipant(row);
    if (!added) return error("This hat was just locked — no more slips can go in.", 409);

    return json({ participant: toPublic(row) }, 201);
  } catch (err) {
    return handleError(err);
  }
}
