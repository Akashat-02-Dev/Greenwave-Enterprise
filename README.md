# Greenwave Enterprise B2B Wholesale Platform (Australia)

Australia's premier procurement platform for bulk ordering of natural, recycled, and eco-friendly products (**Jute**, **Areca palm leaf**, and **Bamboo**). Built on a serverless architecture with Next.js App Router and Supabase PostgreSQL.

---

## Architecture Overview

* **Frontend**: Next.js 16 (React 19, TypeScript, App Router, SSR, Server Components)
* **UI & Aesthetics**: Tailwind CSS v4 + Material 3 + Glassmorphism (`backdrop-blur-md`, subtle diffused shadows, pill-shaped buttons)
* **Brand Palette**:
  * Forest Green: `#166534` (Primary brand, CTAs)
  * Bamboo Sprout: `#86EFAC` (Accents, badges, highlights)
  * Charcoal: `#1F2937` (Primary text, deep contrast)
  * Muted Earth: `#78716C` (Subtle text, borders)
  * Soft Sand: `#F3EFEA` (Organic background tone)
* **Typography**: Outfit (Headings & Display), Inter (Body & Data Tables)
* **Backend BaaS**: Supabase
  * PostgreSQL with strict Row-Level Security (RLS)
  * Supabase Auth (JWT with custom claims: `buyer`, `admin`)
  * Supabase Storage:
    * `product-images` (Public Read)
    * `custom-designs` (Private, isolated per `auth.uid()`)
* **Infrastructure**: Hostinger Node.js Web App environment

---

## Database Setup (Supabase)

1. Open your Supabase project dashboard -> **SQL Editor**.
2. Run the SQL schema script in [`supabase/schema.sql`](./supabase/schema.sql):
   * Creates `profiles`, `products`, `bulk_pricing_tiers`, `orders`, and `order_items` tables.
   * Enables strict Row-Level Security (RLS) policies.
   * Sets up auth trigger for automatic B2B profile creation.
   * Configures public and private storage buckets and access policies.
3. Run the seed data script in [`supabase/seed.sql`](./supabase/seed.sql) to populate initial Australian eco-friendly wholesale catalog and pricing tier brackets.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (.env.local)
cp .env.local.example .env.local

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Application Route Map

| Route | Role | Description |
|---|---|---|
| `/` | Public | Brand story, sustainability mission, eco-materials showcase, client trust credentials |
| `/catalog` | Public | Searchable & filterable wholesale product catalog (Jute, Areca, Bamboo) |
| `/product/[id]` | Public | Product specifications, MOQ rules, and live dynamic volume tier pricing calculator |
| `/login` | Public | B2B Portal Authentication with ABN registration and 1-click test persona access |
| `/checkout/configure` | Buyer | 3-step Customization Engine: Volume Tier Lock ➔ Logo Upload ➔ Dynamic Quote |
| `/checkout/payment` | Buyer | Australian delivery address verification, ABN confirmation, and Net-30 invoicing |
| `/dashboard` | Buyer | Buyer Hub: Active production runs, quick reorders, invoices, company profile |
| `/dashboard/orders/[id]`| Buyer | Live order tracking stepper (Review ➔ Manufacturing ➔ Freight ➔ Delivered) |
| `/admin` | Admin | Operations Command Center: High-level metrics, pending reviews, low stock alerts |
| `/admin/orders` | Admin | Centralized B2B orders table, design proof review, status lifecycle updates |
| `/admin/catalog` | Admin | Product catalog & inventory CRUD with volume pricing tier adjustments |
| `/admin/logistics` | Admin | Australian freight dispatch manager (StarTrack, Toll, Australia Post) |

---

## Hostinger Node.js Web App Deployment

1. Commit and push all repository changes to your GitHub `main` branch.
2. In Hostinger Control Panel:
   * Navigate to **Websites** ➔ **Node.js Web App**.
   * Link your GitHub repository and select the `main` branch.
   * Specify Node.js version `20.x` or `22.x`.
   * Set Application root to `/` and startup script to `npm start`.
3. In Hostinger Environment Variables, inject:
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   * `SUPABASE_SERVICE_ROLE_KEY`
4. Click **Deploy**. Hostinger will automatically run `npm install`, `npm run build`, and launch the Next.js production SSR server.
