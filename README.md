# Bechedaw Client

Next.js App Router frontend for **Bechedaw.com**, a community marketplace for buying and selling pre-owned goods. It hosts BetterAuth authentication, renders the public marketplace, buyer/seller/admin dashboards, checkout and payment pages, and talks to the Express API in `bechedaw-server`.

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict)
- Tailwind CSS v4 (CSS-first theme in `src/app/globals.css`)
- shadcn/ui + Base UI components, Lucide icons, Sonner toasts
- BetterAuth with the MongoDB adapter and JWT plugin
- Express API at `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:5000`)

## Getting started

```bash
npm install
# create a .env file with the variables listed below
npm run seed:auth   # create demo auth users (admin, buyer, sellers)
npm run dev
```

Open `http://localhost:3000`. Start `bechedaw-server` and run its `npm run seed` to populate categories, listings, orders, and payments.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run seed:auth` | Create demo BetterAuth accounts from env-configured credentials |

## Environment variables

| Variable | Description |
| --- | --- |
| `BETTER_AUTH_URL` | Public URL of the client hosting BetterAuth (default `http://localhost:3000`) |
| `BETTER_AUTH_SECRET` | Secret used by BetterAuth to sign sessions |
| `MONGODB_URI` | MongoDB connection string shared with the API |
| `MONGODB_DB` | Database name (default `bechedaw`) |
| `NEXT_PUBLIC_API_BASE_URL` | Express API base URL (default `http://localhost:5000`) |
| `ADMIN_EMAILS` | Comma-separated emails promoted to admin on signup |
| `ADMIN_PASSWORD` | Password used for the seeded admin account |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional Stripe publishable key (hosted Checkout redirects do not require it) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used for `robots.txt` and `sitemap.xml` |

Never commit real secrets — `.env` is gitignored; keep production values in your deployment environment.

## Demo accounts

After running `npm run seed:auth` and the server seed:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bechedaw.com` | `Admin@123` (or `ADMIN_PASSWORD`) |
| Buyer | `buyer@bechedaw.com` | `Buyer@123` |
| Seller | `seller@bechedaw.com` | `Seller@123` |
| Seller | `seller2@bechedaw.com` | `Seller@1234` |
| Pending seller | `pending@bechedaw.com` | `Pending@123` |

## Features

- **Public marketplace**: home page with featured finds, browse listings with URL-synced filters/sorting/pagination, category pages, listing detail with gallery and reviews, AI assistant, about/contact/terms.
- **Authentication**: login/register with validation, demo shortcuts, and role-aware redirects.
- **Buyer dashboard**: orders, order details, wishlist, profile, and seller applications.
- **Seller dashboard**: listing management, sales/purchases, order fulfillment, and profile.
- **Admin dashboard**: moderation for listings, categories, orders, reviews, users, sellers, seller applications, and payment transactions.
- **Checkout & payments**: order creation, Stripe Checkout redirect or sandbox gateway, payment success/cancel pages, and refunds from the admin dashboard.
- **Notifications**: navbar bell with per-item clear and clear-all actions.

## Project structure

```text
src/
  app/            App Router routes (public pages, dashboards, payment, API auth)
  components/     Shared UI, navbar/footer, dashboard forms and guards
  hooks/          Data fetching hooks (useApi)
  lib/            API client, auth config, types and helpers
scripts/
  seed-auth.ts    Demo BetterAuth account seeding
```

## Payments

Checkout calls `POST /api/payments/initiate` on the API. When the server has `STRIPE_SECRET_KEY` configured it returns a hosted Stripe Checkout URL and the browser redirects there; otherwise it returns the in-app sandbox gateway URL (`/payment/demo`). Stripe returns to the API callback which verifies the session and redirects to `/payment/success` or `/payment/cancel`.
