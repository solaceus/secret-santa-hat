import { BUDGET } from "@/lib/types";
import { getStore } from "@/lib/server/store";
import { newHatCode, newToken, sha256 } from "@/lib/server/security";
import { error, handleError, json } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** Create a hat. The host token is returned once and only its hash is stored. */
export async function POST() {
  try {
    const store = getStore();
    for (let i = 0; i < 8; i++) {
      const code = newHatCode();
      if (await store.getHat(code)) continue;
      const hostToken = newToken();
      await store.createHat({
        code,
        host_token_hash: sha256(hostToken),
        status: "open",
        budget: BUDGET,
        created_at: new Date().toISOString(),
      });
      return json({ code, hostToken }, 201);
    }
    return error("Couldn't find a free hat code. Try again!", 503);
  } catch (err) {
    return handleError(err);
  }
}
