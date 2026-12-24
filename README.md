# Bechedaw Client

**Project:** Bechedaw.com — Community Buy & Sell Marketplace  
**Repository:** `bechedaw-client` (Next.js frontend)

## Purpose

Bechedaw is a community marketplace where people in India can buy and sell pre-owned goods such as electronics, books, furniture, and fashion. The client app hosts BetterAuth authentication, renders the public marketplace, provides buyer, seller, and admin dashboards, handles checkout and payment pages, and communicates with the Express API in `bechedaw-server`.

## Live URLs

| Service | URL |
| --- | --- |
| Client (web app) | https://bechedaw-client-two.vercel.app |
| API server | https://bechedaw-server-kappa.vercel.app |
| API health check | https://bechedaw-server-kappa.vercel.app/api/health |
| Local development | http://localhost:3000 |

## Key features

- **Public marketplace:** animated home page with featured listings, popular categories, how-it-works, benefits, testimonials, and seller calls to action.
- **Browse & search:** `/listings` with URL-synced search, category/price/condition/location filters, active filter chips, oldest/newest sorting, mobile filter sheet, and pagination.
- **Categories:** category index and category detail pages with sorting and pagination.
- **Listing details:** image gallery, wishlist toggle, seller information and reviews, and related listings.
- **AI assistant:** marketplace assistant page backed by the API's Gemini integration with a local fallback.
- **Authentication:** login and registration with validation, demo account shortcuts, role-aware redirects, and session handling via BetterAuth.
- **Buyer dashboard:** orders, order details, wishlist, profile management, and seller applications.
- **Seller dashboard:** create/edit/manage listings, sales, purchases, order fulfillment, and profile management.
- **Admin dashboard:** moderation for listings, categories, orders, reviews, users, sellers, seller applications, and payment transactions.
- **Checkout & payments:** order creation with online card/UPI payment (Stripe Checkout, with an in-app sandbox gateway fallback) or Cash on Delivery, payment success/cancel pages, COD delivery settlement, and refunds from the admin dashboard.
- **Notifications:** navbar notification bell with per-item and clear-all actions.
- **Supporting pages:** about, contact, terms, unauthorized, 404, global error boundary, robots.txt, and sitemap.xml.

## Test credentials

Create these accounts with `npm run seed:auth` and the server `npm run seed` for local development. The production demo database uses the same credentials.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bechedaw.com` | `Admin@123` |
| Buyer | `buyer@bechedaw.com` | `Buyer@123` |
| Seller | `seller@bechedaw.com` | `Seller@123` |

Additional seeded accounts:

| Role | Email | Password |
| --- | --- | --- |
| Seller (second store) | `seller2@bechedaw.com` | `Seller@1234` |
| Pending seller | `pending@bechedaw.com` | `Pending@123` |

## npm packages used

### Dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | 16.5.3 | React framework with App Router and Turbopack |
| `react` | 19.3.1 | UI component library |
| `react-dom` | 19.3.1 | React DOM renderer |
| `better-auth` | ^1.7.31 | Authentication (email/password sessions and JWT plugin) |
| `@better-auth/mongo-adapter` | ^1.7.31 | BetterAuth MongoDB storage adapter |
| `mongodb` | ^7.10.1 | MongoDB driver used by BetterAuth |
| `jose` | ^6.3.1 | JWT utilities |
| `@base-ui/react` | ^1.10.0 | Accessible UI primitives |
| `shadcn` | ^4.24.1 | UI component generator used with Base UI |
| `class-variance-authority` | ^0.7.1 | Component variant styling |
| `clsx` | ^2.1.1 | Conditional class names |
| `tailwind-merge` | ^3.7.3 | Merging Tailwind classes |
| `cn` | ^0.5.2 | Class name helper |
| `tw-animate-css` | ^1.5.0 | Tailwind animation utilities |
| `lucide-react` | ^1.94.0 | Icon set |
| `react-icons` | ^5.7.0 | Additional icon pack |
| `motion` | ^15.0.3 | Animations and transitions |
| `next-themes` | ^0.4.6 | Theme support |
| `react-hook-form` | ^7.94.0 | Form state management |
| `@hookform/resolvers` | ^7.0.22 | Zod resolver for react-hook-form |
| `zod` | ^4.6.7 | Schema validation |
| `date-fns` | ^4.4.0 | Date formatting |
| `recharts` | ^3.8.0 | Dashboard charts |
| `sonner` | ^2.0.8 | Toast notifications |

### Dev dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `tailwindcss` | 4.3.3 | CSS-first utility styling (Tailwind CSS v4) |
| `@tailwindcss/turbopack` | 4.3.3 | Tailwind CSS v4 Turbopack loader |
| `@types/node` | ^20 | Node.js type definitions |
| `@types/react` | ^19 | React type definitions |
| `@types/react-dom` | ^19 | React DOM type definitions |
| `eslint` | ^10 | Linting |
| `eslint-config-next` | 16.5.3 | Next.js ESLint configuration |
| `tsx` | ^4.23.16 | Runs the TypeScript seed script |
| `typescript` | ^5 | Type checking |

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

Never commit real secrets — `.env` is gitignored; keep production values in the Vercel project environment variables.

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

Checkout lets buyers choose between two payment methods:

- **Online payment (card/UPI/netbanking):** Checkout creates an order and calls `POST /api/payments/initiate` on the API. When the server has `STRIPE_SECRET_KEY` configured it returns a hosted Stripe Checkout URL and the browser redirects there; otherwise it returns the in-app sandbox gateway URL (`/payment/demo`). Stripe returns to the API callback which verifies the session and redirects to `/payment/success` or `/payment/cancel`.
- **Cash on Delivery (COD):** Checkout calls `POST /api/orders` with `paymentMethod: "cod"`. The order is confirmed immediately, the listing is reserved as sold, and a pending `cod` payment transaction is recorded. The seller can ship COD orders without prior online payment; confirming delivery marks the cash payment as collected (order `paymentStatus: "paid"`). Cancelling a COD order before shipment releases the listing back to the marketplace.
