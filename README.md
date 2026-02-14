# Nursery Room Art

Ecommerce storefront for nursery-themed wall art, printed on premium canvas and acrylic. All artwork is sourced from CC0/Public Domain sources (Openverse, Wikimedia Commons, The Met Open Access).

## Tech Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** TailwindCSS
- **Database:** PostgreSQL + Prisma ORM
- **Payments:** Stripe Checkout
- **Auth:** NextAuth.js (credentials-based admin login)
- **Validation:** Zod
- **Image Processing:** Sharp
- **Code Quality:** ESLint + Prettier

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose (for PostgreSQL)
- Stripe account (for checkout)

### 1. Clone and Install

```bash
git clone <repo-url> nursery-art
cd nursery-art
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and fill in:
- `DATABASE_URL` — already set for local Docker Postgres
- `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
- `STRIPE_SECRET_KEY` — from your Stripe dashboard (test mode)
- `STRIPE_PUBLISHABLE_KEY` — from your Stripe dashboard (test mode)
- `STRIPE_WEBHOOK_SECRET` — from Stripe CLI or dashboard

### 3. Start PostgreSQL

```bash
docker-compose up -d
```

### 4. Run Migrations

```bash
npx prisma migrate dev --name init
```

Or push schema directly (for development):

```bash
npx prisma db push
```

### 5. Seed the Database

Seed with placeholder artwork (no API calls needed):

```bash
npm run db:seed
```

Or import real artwork from Openverse:

```bash
npm run import:openverse
```

You can also import with a custom query:

```bash
npm run import:openverse -- "baby animal watercolor" 12
```

### 6. Start Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 7. (Optional) Stripe Webhooks

For local webhook testing, use the Stripe CLI:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Project Structure

```
nursery-art/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed script with placeholder data
├── scripts/
│   └── import-openverse.ts    # CLI import from Openverse API
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/         # Admin API routes
│   │   │   ├── artworks/      # Public artwork API
│   │   │   ├── auth/          # NextAuth routes
│   │   │   ├── checkout/      # Stripe checkout session
│   │   │   └── webhooks/      # Stripe webhook handler
│   │   ├── admin/             # Admin dashboard & import UI
│   │   ├── browse/            # Browse/filter artworks
│   │   ├── cart/              # Shopping cart
│   │   ├── checkout/success/  # Post-checkout success
│   │   ├── product/[slug]/    # Product detail pages
│   │   ├── about/             # About page
│   │   ├── shipping/          # Shipping info
│   │   ├── returns/           # Returns policy
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/
│   │   ├── Header.tsx         # Site header with cart count
│   │   ├── Footer.tsx         # Site footer
│   │   ├── ProductActions.tsx  # Size/material selector + add to cart
│   │   └── VariantToggle.tsx  # Admin variant active toggle
│   ├── config/
│   │   └── pricing.ts         # Pricing rules (sizes, materials, prices)
│   └── lib/
│       ├── auth.ts            # NextAuth configuration
│       ├── cart.ts            # Client-side cart (localStorage)
│       ├── prisma.ts          # Prisma client singleton
│       ├── stripe.ts          # Stripe client
│       └── validations.ts     # Zod schemas
├── public/
│   └── images/
│       ├── originals/         # Original downloaded images
│       └── optimized/         # Sharp-optimized images
├── docker-compose.yml         # PostgreSQL for local dev
├── LEGAL.md                   # Licensing constraints & compliance
├── .env.example               # Environment variable template
└── package.json
```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:push` | Push schema to database |
| `npm run db:seed` | Seed database with placeholder art |
| `npm run db:studio` | Open Prisma Studio |
| `npm run import:openverse` | Import art from Openverse API |

## Pricing

Pricing is configured in `src/config/pricing.ts`. Base prices are for canvas; acrylic uses a 1.6x multiplier.

| Size | Canvas | Acrylic |
| --- | --- | --- |
| 8" x 10" | $39.00 | $62.40 |
| 11" x 14" | $59.00 | $94.40 |
| 12" x 16" | $69.00 | $110.40 |
| 16" x 20" | $89.00 | $142.40 |
| 18" x 24" | $109.00 | $174.40 |
| 24" x 36" | $149.00 | $238.40 |

## Admin

Access the admin dashboard at `/admin`. Default credentials are set in `.env`:

- Email: `admin@nurseryart.com`
- Password: `change-me-in-production`

The admin dashboard lets you:
- View all artworks and their variants
- Toggle variants active/inactive
- Import new artwork from Openverse
- View recent orders

## Artwork Licensing

All artwork must be CC0 (Creative Commons Zero) or Public Domain. See [LEGAL.md](./LEGAL.md) for full details on:
- Acceptable vs. excluded licenses
- Approved sources
- Metadata requirements
- Compliance responsibilities

## License

ISC
