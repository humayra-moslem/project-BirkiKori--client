# BikriKori.com — Community Buy & Sell Marketplace

A complete marketplace (formerly the Pizza-House project, converted) with an
Express + MongoDB backend in `app/` and a Next.js 16 frontend in `web/`.

## Structure

```
project-root/
├── app/        # Express.js backend (BetterAuth + JWT, Stripe, Gemini)
├── web/        # Next.js frontend (App Router, TypeScript, Tailwind)
├── README.md
└── .gitignore
```

## Run locally

Backend (`app/`):

```bash
cd app
npm install
cp .env.example .env   # fill in your MongoDB, Stripe, Google and Gemini keys
npm run migrate        # one-time: legacy role migration + category seed + indexes
npm run dev            # http://localhost:5000
```

Frontend (`web/`):

```bash
cd web
npm install
cp .env.example .env
npm run dev            # http://localhost:3000
```

## How it works

- **Auth:** BetterAuth runs on the Express server at `/api/auth/*` with the
  MongoDB adapter (existing users in the `pizza-house` database are preserved;
  set `MONGODB_DATABASE` to change). The `jwt` plugin issues signed tokens;
  Express middleware verifies them against the server JWKS and re-reads fresh
  role/`sellerStatus` from MongoDB. Roles: `admin`, `user`, `seller`
  (seller: `pending` → `approved`/`rejected`).
- **Listings:** sellers (approved only) create listings that start `pending`;
  admins approve/reject/feature them. Public browse is server-side
  search/filter/sort/pagination via MongoDB queries.
- **Payments (no webhooks):** "Buy now" creates a pending order + Stripe
  Checkout Session from the database price. After redirect, the frontend calls
  `POST /api/payments/verify`, and the server retrieves the session from
  Stripe and verifies amount, currency, order and buyer before marking the
  order paid. Verification is idempotent and safe to retry.
- **AI assistant:** `POST /api/ai-assistant/chat` searches real approved
  listings in MongoDB and (when `GEMINI_API_KEY` is set) asks Gemini to answer
  using only that data — it never invents products or prices.
- **Analytics:** dashboard stats are computed with MongoDB aggregation
  pipelines (`$match/$group/$lookup/$project/$sort`).

## Environment

See `app/.env.example` and `web/.env.example`. All secrets (Stripe secret key,
BetterAuth secret, Gemini/ImgBB keys, Mongo URI) stay in `app/.env` only.
