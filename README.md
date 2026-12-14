# 🎅 Secret Santa Hat

A whimsical Christmas Secret Santa web app. Friends spin a (very rigged) budget wheel, build a Duolingo-style avatar, drop a paper slip into a big illustrated Christmas hat, and, once the host locks and shuffles, draw their match with a 4-digit PIN.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Supabase (with a local JSON file fallback for development) · Web Audio API (music box, no audio files).

---

## Features

| | |
|---|---|
| 🎡 **Rigged budget wheel** | 9 slices ($1 / $3 / $5 × 3). The final angle is computed so a fast 6–8-turn spin always decelerates onto a **$3** slice, within ±10° of its center. See `riggedRotation()` in `src/components/BudgetWheel.tsx`. |
| 🧑‍🎄 **Avatar builder** | Layered SVG with a live preview, a Randomize button and 6 icon tabs. Every list has exactly 5 options: skin, eye color + expression, hair color + style, glasses, facial hair, Christmas headwear. Saved as JSON on the participant. |
| 🎩 **Fill the hat** | Name, wishlist hint (under $3) and a 4-digit PIN. A folded slip stamped with your avatar floats down into the hat. |
| 👥 **Live lobby** | Avatars around the hat, refreshed every 3 s. Before the lock it shows "In the Hat"; after it shows "Drawn! ✓" or "Waiting to draw…". It never shows who has whom. |
| 🔀 **Server-side derangement** | Crypto-random Fisher–Yates, retried until nobody has themselves, so each person is drawn exactly once. Assignments never appear in public API responses. |
| ✉️ **Draw & reveal** | Tap your avatar, enter your PIN, and a slip pulls out of the hat and unfolds to show your match's avatar, name, wishlist and the $3 reminder. |
| 💌 **Closing card** | "Thanks for participating!" plus a collapsible, PIN-protected "Peek at my match again". |
| 🎶 **Music box** | A soft Web Audio loop of *Jingle Bells* (public domain). It starts on your first tap and has a floating Music On/Off toggle that is saved in localStorage. |

---

## Local development (no Supabase needed)

Requires **Node.js 18.18+** (Node 20 or 22 LTS recommended).

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

With no Supabase variables set, data is stored in `./.data/secret-santa.json`. Delete that file to start fresh.

### Testing the full flow by yourself

Each browser profile acts as one person. The app keeps "who am I" and the host token in `localStorage`.

1. **Window A (host):** open `http://localhost:3000`, spin the wheel, then click **Create a Christmas Hat**. Join with a name and PIN, then click **Copy Invite Link**.
2. **Windows B and C:** open the invite link in a private/incognito window and in a second browser. Spin, build an avatar and join. You need **at least 3 slips** to shuffle.
3. **Window A:** click **Lock Hat & Shuffle**. Every lobby switches to "Waiting to draw…" within about 3 seconds.
4. **In each window:** tap your own avatar, enter your PIN and click **Draw from the Hat**.

To replay the budget wheel, run `localStorage.removeItem("ss-budget-spun")` in the browser console.

---

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `SUPABASE_URL` | server | Your project URL, e.g. `https://abcd1234.supabase.co`. `NEXT_PUBLIC_SUPABASE_URL` is accepted as a fallback. |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Service role key. **Server only: never prefix it with `NEXT_PUBLIC_`.** |
| `LOCAL_DB_PATH` | optional | Custom path for the local JSON store. |

If **both** Supabase variables are set, the app uses Supabase. Otherwise it uses the local JSON file. Copy `.env.example` to `.env.local` to set them locally.

> **Why the service role key?** All reads and writes go through Next.js route handlers. The tables have Row Level Security turned on with **no** public policies, so nobody can read PIN hashes, wishlists or assignments with the public anon key. The browser never talks to Supabase directly. The lobby uses short polling instead of Supabase Realtime for the same reason: Realtime would need tables that the browser can read.

---

## Supabase SQL schema

Run this in **Supabase → SQL Editor → New query**:

```sql
-- Hats (rooms)
create table if not exists public.hats (
  code             text primary key,
  host_token_hash  text not null,                 -- sha256 of the host token; the token lives only in the host's browser
  status           text not null default 'open' check (status in ('open', 'locked')),
  budget           integer not null default 3,
  created_at       timestamptz not null default now()
);

-- Participants (slips)
create table if not exists public.participants (
  id               uuid primary key,
  hat_code         text not null references public.hats(code) on delete cascade,
  name             text not null check (char_length(name) between 1 and 30),
  wishlist         text not null default '' check (char_length(wishlist) <= 300),
  pin_hash         text not null,                 -- scrypt "salt:hash", never the raw PIN
  avatar           jsonb not null,                -- { skin, eyeColor, expression, hairColor, hairStyle, glasses, facialHair, headwear } each 0..4
  assigned_to      uuid references public.participants(id) on delete set null,  -- secret: who this person gifts
  has_drawn        boolean not null default false,
  failed_attempts  integer not null default 0,
  locked_until     timestamptz,
  created_at       timestamptz not null default now()
);

create index if not exists participants_hat_code_idx on public.participants (hat_code, created_at);
create unique index if not exists participants_hat_name_uniq on public.participants (hat_code, lower(name));

-- Lock everything down: no policies = no access for anon/authenticated roles.
-- The server uses the service role key, which bypasses RLS.
alter table public.hats enable row level security;
alter table public.participants enable row level security;
```

---

## Deploying to Vercel

1. **Create a Supabase project** at <https://supabase.com>, then run the SQL above in the SQL Editor.
2. In Supabase, go to **Project Settings → API** and copy the **Project URL** and the **service_role** key.
3. Push this folder to a GitHub, GitLab or Bitbucket repository.
4. In Vercel, go to **Add New… → Project**, import the repository and keep the defaults (Framework: Next.js).
5. Under **Environment Variables**, add:
   - `SUPABASE_URL` = your Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = your service_role key
6. Click **Deploy**. Then open the site and create a hat.

> ⚠️ The local JSON store is for development only. Vercel's filesystem is read-only and not shared between instances, so production **must** use Supabase.

---

## How the secrets stay secret

- `GET /api/hats/[code]` returns only `{ id, name, avatar, hasDrawn }` for each person. It never returns wishlists, PINs or assignments.
- `POST /api/hats/[code]/draw` requires a participant id **and** the matching PIN. It returns only that person's match.
- After 5 wrong PINs, that slip is locked for 5 minutes, which makes guessing a 4-digit PIN impractical.
- PINs are hashed with scrypt and a random salt. Host tokens are stored as SHA-256 hashes.
- Only the host token can lock the hat. Locking is a conditional `open → locked` update, so two clicks can't shuffle twice.

## API

| Method & path | Body | Returns |
|---|---|---|
| `POST /api/hats` | – | `{ code, hostToken }` |
| `GET /api/hats/:code` | – | `{ code, status, budget, participants[] }` |
| `POST /api/hats/:code/participants` | `{ name, wishlist, pin, avatar }` | `{ participant }` |
| `POST /api/hats/:code/lock` | `{ hostToken }` | `{ ok: true }` |
| `POST /api/hats/:code/draw` | `{ participantId, pin }` | `{ match: { name, avatar, wishlist, budget } }` |

## Project layout

```
src/
  app/
    page.tsx                 Home: wheel gate → create / join
    hat/[code]/page.tsx      Hat room
    api/hats/...             Route handlers (create, room state, join, lock, draw)
  components/
    BudgetWheel.tsx          Rigged spin math + wheel art
    Avatar.tsx               Layered SVG character
    AvatarBuilder.tsx        Duolingo-style editor
    ChristmasHat.tsx         Centerpiece hat illustration
    HatRoom.tsx              Room logic, polling, phases
    SlipDrop.tsx / DrawFlow.tsx / ClosingCard.tsx   Animations and reveal
    TopBar.tsx               $3 badge + music toggle
  lib/
    avatar.ts                Option lists (5 each) + sanitizer
    music.ts                 Web Audio music box
    server/                  Store adapters, derangement, hashing
```

*Jingle Bells* by James Lord Pierpont (1857) is in the public domain. All artwork is inline SVG drawn for this project.
