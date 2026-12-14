import { randomInt } from "crypto";

/**
 * Uniformly random derangement: a permutation with no fixed points.
 * Fisher–Yates shuffle with a crypto RNG, retried until nobody draws themselves
 * (expected ~e ≈ 2.7 attempts). Every id gives exactly once and receives exactly once.
 * Returns a map of giver id -> receiver id.
 */
export function derange(ids: string[]): Map<string, string> {
  if (ids.length < 2) throw new Error("Need at least 2 participants for a derangement");
  if (new Set(ids).size !== ids.length) throw new Error("Participant ids must be unique");

  for (let attempt = 0; attempt < 10_000; attempt++) {
    const perm = [...ids];
    for (let i = perm.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    if (perm.every((receiver, i) => receiver !== ids[i])) {
      return new Map(ids.map((giver, i) => [giver, perm[i]]));
    }
  }
  throw new Error("Could not build a derangement"); // practically unreachable
}
