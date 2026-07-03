# PactPay — MVP

Escrow protection for deals made anywhere (Instagram, WhatsApp, physical shop, etc). Built to the
5-screen MVP spec: Landing → Create Payment Request → Buyer Payment Page → Order Tracking → Dispute.

Escrow is **simulated** for this build: a backend state machine ("funds locked", "released",
"refunded") rather than a real on-chain smart contract or live payment processor. This was the
explicit trade-off for a 3-day build — see "Going from simulated to real money" below.

## 1. Local setup (do this first)

You'll need Node 18+ and a Postgres database. The fastest free option is
[Neon](https://neon.tech) or [Supabase](https://supabase.com) — sign up, create a project, and
copy the connection string. It works identically for local dev and for the deployed app, so you
only do this once.

```bash
npm install
cp .env.example .env
# paste your DATABASE_URL into .env, set ADMIN_SECRET to any long random string
npx prisma db push   # creates the tables in your database
npm run dev           # http://localhost:3000
```

If `npm install` or `prisma db push` fail, it's almost always one of: wrong DATABASE_URL, or the
Postgres project not fully provisioned yet (Neon/Supabase take ~30s to spin up after creation).

## 2. The five screens, and where they live

| Screen | Route | Who sees it |
|---|---|---|
| 1. Landing | `/` | Everyone |
| 2. Create payment request | `/create` | Seller |
| 3. Buyer payment page | `/pay/[code]` | Buyer |
| 4. Order tracking | `/order/[code]` (buyer) and `/order/[code]/manage` (seller) | Both |
| 5. Dispute | `/dispute/[code]` | Either party |
| Admin (resolves disputes) | `/admin` | Admin only, gated by `ADMIN_SECRET` |

There's no login system. The seller's "manage" link and the buyer's "pay/tracking" link are two
different URLs generated from the same order code — whoever holds which link is treated as that
role. That matches the original "seller creates a link, sends it" flow, and is the right amount of
auth for a 3-day MVP. It is **not** enough for production (see below).

## 3. The escrow state machine

```
CREATED → FUNDS_LOCKED → SHIPPED → IN_TRANSIT → DELIVERED → CONFIRMED
                ↓             ↓          ↓           ↓
                └────────→ DISPUTED → RESOLVED_RELEASE | RESOLVED_REFUND
```

Every transition is a real API call backed by Postgres (see `app/api/`), so the state is durable
and survives refreshes/restarts — this is not in-memory mock data. `lib/status.ts` is the single
source of truth for what's allowed from which state; check there first if something doesn't
transition the way you expect.

## 4. Deploying (Day 3)

1. Push this folder to a GitHub repo.
2. Go to [vercel.com](https://vercel.com), import the repo. Next.js is auto-detected, no config
   needed.
3. Add the two environment variables from your `.env` (`DATABASE_URL`, `ADMIN_SECRET`) in the
   Vercel project settings, plus `NEXT_PUBLIC_BASE_URL` set to your `*.vercel.app` URL.
4. Deploy. That's it — same database you used locally, so any test orders you created carry over.

## 5. Known limitations (read before you demo or pitch this)

- **Admin auth is a single shared secret**, not real accounts. Fine for one or two admins during
  an MVP test; replace with real auth before giving access to more people.
- **Dispute evidence (photos/screenshots) is stored as base64 directly in Postgres**, capped at
  ~3.5MB per item, to avoid needing an object storage integration in 3 days. Swap for S3/R2/
  Cloudinary before this sees real volume — base64-in-Postgres doesn't scale.
- **No real payment rail.** "Pay securely" and "Connect wallet" are simulated — no money actually
  moves. This was the deliberate choice from your 3-day scoping call.
- **No role authentication beyond link possession.** Anyone with a tracking link can click
  "Confirm delivery"; anyone with a manage link can mark things shipped. Acceptable for a private
  pilot, not for an adversarial public launch.

## 6. Going from simulated to real money (after the MVP validates)

Two realistic paths, roughly in order of effort:
- **Fiat escrow**: integrate a payments processor with a hold/capture flow (e.g. Paystack/Stripe
  manual capture) — swap the logic in `app/api/requests/[code]/pay/route.ts` and
  `.../resolve/route.ts` to call the processor instead of just flipping a status.
- **On-chain escrow**: replace the same two files with calls to an audited smart contract (get it
  audited before real funds touch it). The rest of the app — all 5 screens, the dispute flow, the
  admin panel — doesn't need to change; they just read/write order status the same way.

## 7. Suggested Day 2 / Day 3 test pass

Run through the full happy path once, then the dispute path once, end to end:
1. `/create` → fill the form → copy the generated link and the manage link.
2. Open the payment link in a different browser/incognito window (playing buyer) → connect wallet
   → pay. Confirm you land on "Funds Secured".
3. Go back to the manage link (playing seller) → enter shipping info → mark shipped → in transit →
   delivered.
4. As buyer, refresh `/order/[code]` and confirm delivery shows live status updates, then click
   "Confirm delivery".
5. Repeat steps 1–3 on a second order, then click "Open dispute" as buyer, submit a photo and a
   note, go to `/admin`, enter your `ADMIN_SECRET`, open the dispute, and resolve it both ways
   (test on two separate orders — release on one, refund on the other) to confirm both paths work.
