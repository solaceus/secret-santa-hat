import { promises as fs } from "fs";
import path from "path";
import type { HatRow, ParticipantRow } from "@/lib/types";
import type { LockResult, Store } from "./types";

interface DB {
  hats: Record<string, HatRow>;
  participants: ParticipantRow[];
}

const FILE = process.env.LOCAL_DB_PATH || path.join(process.cwd(), ".data", "secret-santa.json");

// Next.js bundles each route separately, so share one write queue per process via globalThis.
const g = globalThis as unknown as { __secretSantaQueue?: Promise<unknown> };

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const prev = g.__secretSantaQueue ?? Promise.resolve();
  const run = prev.then(fn, fn);
  g.__secretSantaQueue = run.catch(() => undefined);
  return run;
}

async function readDb(): Promise<DB> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as DB;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return { hats: {}, participants: [] };
    throw err;
  }
}

async function writeDb(db: DB): Promise<void> {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

export function createLocalStore(): Store {
  return {
    kind: "local",

    createHat: (hat) =>
      withLock(async () => {
        const db = await readDb();
        db.hats[hat.code] = hat;
        await writeDb(db);
      }),

    getHat: async (code) => (await readDb()).hats[code] ?? null,

    listParticipants: async (code) =>
      (await readDb()).participants
        .filter((p) => p.hat_code === code)
        .sort((a, b) => a.created_at.localeCompare(b.created_at)),

    getParticipant: async (code, id) =>
      (await readDb()).participants.find((p) => p.hat_code === code && p.id === id) ?? null,

    addParticipant: (p) =>
      withLock(async () => {
        const db = await readDb();
        if (db.hats[p.hat_code]?.status !== "open") return false;
        db.participants.push(p);
        await writeDb(db);
        return true;
      }),

    updateParticipant: (id, patch) =>
      withLock(async () => {
        const db = await readDb();
        const row = db.participants.find((p) => p.id === id);
        if (row) Object.assign(row, patch);
        await writeDb(db);
      }),

    lockHat: (code, minParticipants, assign) =>
      withLock(async (): Promise<LockResult> => {
        const db = await readDb();
        const hat = db.hats[code];
        if (!hat) return "not-found";
        if (hat.status === "locked") return "already-locked";
        const people = db.participants.filter((p) => p.hat_code === code);
        if (people.length < minParticipants) return "too-few";
        const pairs = assign(people);
        for (const p of people) p.assigned_to = pairs.get(p.id) ?? null;
        hat.status = "locked";
        await writeDb(db);
        return "locked";
      }),
  };
}
