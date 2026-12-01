# Greenwave Enterprise B2B Platform — Implementation Plan & Architecture Blueprint

## Executive Summary & System Specification
Greenwave Enterprise is an Australian B2B e-commerce procurement portal specializing in bulk ordering and bespoke customization of eco-friendly, natural materials (**Jute**, **Areca palm leaf**, and **Bamboo**). The platform bridges sustainable manufacturing with Australian enterprises, distributors, and retail buyers, featuring minimum order quantities (MOQ), volume-based tiered pricing, custom brand artwork uploads, and end-to-end manufacturing-to-freight tracking.

This implementation plan synthesizes all specifications from the 6 project documents:
1. **Product Requirement Document (PRD)**
2. **Technical Requirement Document (TRD)**
3. **Backend Schema & Architecture (Phase 5)**
4. **User Navigation & App Flow (Phase 3)**
5. **UI/UX Design Brief (Phase 4)**
6. **Step-by-Step Build Sequence (Phase 6)**

---

## 1. System Architecture & Tech Stack

```mermaid
graph TD
    Client["Client Browser (Desktop Priority / Mobile Adaptive)"] --> Next["Hostinger Node.js Web App (Next.js App Router + TypeScript)"]
    Next --> Middleware["Next.js Route Protection & Auth Middleware"]
    Next --> Components["UI Layer: Tailwind CSS + Material 3 + Glassmorphism"]
    Next --> SupabaseClient["Supabase JS Client / Server Actions"]
    SupabaseClient --> SupaAuth["Supabase Auth (JWT + Custom Claims: buyer / admin)"]
    SupabaseClient --> SupaDB["PostgreSQL (Strict Row-Level Security)"]
    SupabaseClient --> SupaStorage["Supabase Storage Buckets"]
    SupaStorage --> BucketPublic["product-images (Public Read)"]
    SupaStorage --> BucketPrivate["custom-designs (Private auth.uid() Isolation)"]
    SupaDB --> Profiles["profiles (ABN, Company, Role)"]
    SupaDB --> Products["products (Jute, Areca, Bamboo)"]
    SupaDB --> BulkPricing["bulk_pricing_tiers (Quantity Brackets)"]
    SupaDB --> Orders["orders (Freight Tracking, Status)"]
    SupaDB --> OrderItems["order_items (Custom Artwork & Specs)"]
```

### Core Technology Stack
* **Frontend Framework**: Next.js 14/15 App Router with TypeScript.
* **UI & Design System**: Tailwind CSS, Google Fonts (**Outfit** for headings/display, **Inter** for body & data tables), Material 3 structured components (diffused colored shadows, `rounded-2xl`, outlined floating inputs, `rounded-full` pill buttons), layered with frosted Glassmorphism (`backdrop-blur-lg`, semi-transparent borders).
* **Color Palette**:
  * Forest Green: `#166534` (Primary brand, active focus states, CTAs)
  * Bamboo Sprout: `#86EFAC` (Accents, badges, highlights)
  * Charcoal: `#1F2937` (Primary text, deep contrast)
  * Muted Earth: `#78716C` (Subtle text, borders)
  * Soft Sand: `#F3EFEA` (Organic background tone)
* **Backend BaaS**: Supabase (PostgreSQL, Supabase Auth, Supabase Storage). Strict Serverless model — no standalone Express/Nest/PHP server.
* **Security**: PostgreSQL Row-Level Security (RLS) enforcing `auth.uid()` tenant isolation; JWT custom claims for role differentiation (`buyer` vs `admin`).
* **Hosting**: Hostinger Node.js Web App environment supporting Next.js SSR and edge-cached routes.

---

## 2. Complete Database Schema & Security Specification

### PostgreSQL Schema DDL (Supabase Ready)

```sql
-- 1. Create Enums
CREATE TYPE user_role AS ENUM ('buyer', 'admin');
CREATE TYPE product_material AS ENUM ('jute', 'areca', 'bamboo');
CREATE TYPE stock_status_enum AS ENUM ('in_stock', 'low_stock', 'out_of_stock');
CREATE TYPE order_status_enum AS ENUM ('pending', 'manufacturing', 'shipped', 'delivered');

-- 2. Profiles Table (Linked with auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'buyer',
    company_name TEXT NOT NULL,
    contact_name TEXT,
    abn TEXT, -- Australian Business Number
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Products Table
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    material product_material NOT NULL,
    description TEXT NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL,
    moq INTEGER NOT NULL DEFAULT 500,
    stock_status stock_status_enum NOT NULL DEFAULT 'in_stock',
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Bulk Pricing Tiers Table
CREATE TABLE public.bulk_pricing_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    min_qty INTEGER NOT NULL,
    max_qty INTEGER, -- NULL represents infinity
    price_per_unit NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Orders Table
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    status order_status_enum NOT NULL DEFAULT 'pending',
    total_amount NUMERIC(12, 2) NOT NULL,
    shipping_address JSONB NOT NULL,
    tracking_number TEXT, -- Australian freight tracking ID
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Order Items Table
CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    custom_design_path TEXT, -- Supabase Storage reference in custom-designs
    custom_instructions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Helper Function: Check if user is Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies: Profiles
CREATE POLICY "Buyers can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Buyers can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins have full access to profiles" ON public.profiles
    FOR ALL USING (public.is_admin());

-- RLS Policies: Products
CREATE POLICY "Public & Buyers can view active products" ON public.products
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins full catalog access" ON public.products
    FOR ALL USING (public.is_admin());

-- RLS Policies: Bulk Pricing Tiers
CREATE POLICY "Anyone can view bulk pricing tiers" ON public.bulk_pricing_tiers
    FOR SELECT USING (true);

CREATE POLICY "Admins full access to bulk pricing tiers" ON public.bulk_pricing_tiers
    FOR ALL USING (public.is_admin());

-- RLS Policies: Orders
CREATE POLICY "Buyers can view own orders" ON public.orders
    FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Buyers can create own orders" ON public.orders
    FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Admins full orders access" ON public.orders
    FOR ALL USING (public.is_admin());

-- RLS Policies: Order Items
CREATE POLICY "Buyers can view own order items" ON public.order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.buyer_id = auth.uid()
        )
    );

CREATE POLICY "Buyers can insert order items for their orders" ON public.order_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.buyer_id = auth.uid()
        )
    );

CREATE POLICY "Admins full order items access" ON public.order_items
    FOR ALL USING (public.is_admin());

-- Automatic Profile Creation Trigger on Auth Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, company_name, contact_name, abn)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'::public.user_role),
    COALESCE(NEW.raw_user_meta_data->>'company_name', 'Enterprise Buyer'),
    NEW.raw_user_meta_data->>'contact_name',
    NEW.raw_user_meta_data->>'abn'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Storage Buckets & Policies
1. **`product-images` (Public)**:
   - High-resolution photography of jute bags, areca dinnerware, bamboo cutlery & packaging.
   - Public read access (`SELECT`).
   - Admin-only write access (`INSERT`, `UPDATE`, `DELETE`).
2. **`custom-designs` (Private)**:
   - Client brand logos, vectors, silkscreen vector artwork.
   - Buyer access rule: `(bucket_id = 'custom-designs' AND (storage.foldername(name))[1] = auth.uid()::text)`
   - Admin access rule: Global read/write for order fulfillment & proof validation.

---

## 3. Site Map & Application Route Map

| Route | Access Level | Description & Features |
|---|---|---|
| `/` | Public | Brand story, sustainability mission, eco-material showcase (Jute, Areca, Bamboo), featured B2B products, client proof points. |
| `/catalog` | Public | Filterable catalog by material, stock availability, and MOQ. Sub-second cached data with live tier previews. |
| `/product/[id]` | Public | Deep product specs, certifications (FSC, EcoCert), real-time volume tier calculator, and MOQ validation. |
| `/login` | Public | B2B Portal Authentication (Email/Password, Enterprise Magic Link, Register with Company Name & Australian ABN). |
| `/dashboard` | Buyer Protected | Active bulk orders, production pipeline status, invoice history, rapid re-order button, company profile. |
| `/checkout/configure` | Buyer Protected | 3-step Customization Engine: <br>• Step 1: Bulk volume specification & tier lock<br>• Step 2: Custom design logo upload direct to private bucket<br>• Step 3: Dynamic quote generation with live proof preview. |
| `/checkout/payment` | Buyer Protected | Australian shipping address verification, ABN confirmation, order submission. |
| `/dashboard/orders/[id]`| Buyer Protected | Order tracking timeline: `Pending` ➔ `Manufacturing` ➔ `Shipped` ➔ `Delivered`. Australian freight tracking ID link, uploaded design asset preview. |
| `/admin` | Admin Protected | Executive B2B overview: pending orders, new client registrations, active production runs, low-stock alerts. |
| `/admin/orders` | Admin Protected | Centralized order management table, status progression, design asset review & download. |
| `/admin/catalog` | Admin Protected | Product catalog CRUD, stock level management, volume pricing tier editor. |
| `/admin/logistics` | Admin Protected | Australian freight dispatch manager, carrier assignment (e.g., StarTrack, Toll, Australia Post B2B), tracking number sync. |

---

## 4. Design System & Glassmorphism Tokens

* **Colors**:
  * Brand Primary: `emerald-800` / `#166534` (Forest Green)
  * Brand Accent: `emerald-300` / `#86EFAC` (Bamboo Sprout)
  * Dark Contrast: `gray-800` / `#1F2937` (Charcoal)
  * Neutral Subdued: `stone-500` / `#78716C` (Muted Earth)
  * Organic Canvas: `#F3EFEA` (Soft Sand)
* **Glassmorphism**:
  * Navigation: `bg-white/70 backdrop-blur-md border-b border-white/30 shadow-sm`
  * Floating Modals: `bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl`
  * Product/Card Containers: `bg-white/80 backdrop-blur-sm border border-emerald-900/10 rounded-2xl shadow-sm hover:shadow-md transition-all`
* **Typography**:
  * Headings (`h1`, `h2`, `h3`): `font-display` (`Outfit`, geometric sans)
  * Body & Data Tables: `font-sans` (`Inter`, highly legible sans)
* **Material 3 Controls**:
  * Buttons: `rounded-full px-6 py-3 font-medium transition-transform active:scale-95`
  * Inputs: Outlined inputs with animated floating label and 2px `#166534` focus ring.

---

## 5. Phased Execution Roadmap

* [ ] **Phase 1: Project Initialization & Next.js Scaffolding**
  * Bootstrap Next.js App Router with TypeScript and Tailwind CSS.
  * Install dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `lucide-react`, `clsx`, `tailwind-merge`.
  * Configure typography (Outfit & Inter) and Tailwind color tokens (`forest-green`, `bamboo-sprout`, `charcoal`, `muted-earth`, `soft-sand`).
  * Initialize Git repository and environment configuration (`.env.local.example`, `.env.local`).
* [ ] **Phase 2: Database Architecture, Migrations & Supabase Configuration**
  * Generate complete PostgreSQL migration script (`supabase/migrations/001_initial_schema.sql`).
  * Configure Supabase client helpers (browser client, server client, middleware client).
  * Provide seed data script with representative eco-friendly Australian products (Jute tote bags, Areca palm leaf dinnerware sets, Bamboo cutlery sets) with tiered pricing.
* [ ] **Phase 3: Core UI Component Library & Layout Shells**
  * Build sticky Glassmorphism Header (`bg-white/70 backdrop-blur-md border-b border-white/30`) with brand identity, desktop navigation, and mobile drawer.
  * Build Enterprise Footer with Australian B2B compliance, ABN notices, and sustainability certifications (FSC, EcoCert, Plastic Free Australia).
  * Implement Material 3 reusable components: `Button`, `Card`, `Badge`, `FloatingInput`, `StatusStepper`.
* [ ] **Phase 4: Public Marketing & Catalog Flow**
  * Construct High-Impact Landing Page (`/`): Eco-hero section, sustainability credentials, featured materials, impact metrics.
  * Build Product Catalog (`/catalog`): Material filter tabs (All, Jute, Areca, Bamboo), stock status indicators, pricing cards.
  * Build Product Details (`/product/[id]`): Detailed specs, interactive volume calculator with dynamic tier breakdown and MOQ enforcement.
* [ ] **Phase 5: Authentication & B2B Customer Onboarding**
  * Build `/login` and registration flow capturing B2B enterprise fields (`company_name`, `contact_name`, `abn`).
  * Setup Next.js middleware for route protection (`/dashboard/*` and `/admin/*`).
* [ ] **Phase 6: Multi-Step Customization & Checkout Engine**
  * Implement `/checkout/configure`:
    * Step 1: Bulk quantity specification with real-time tier calculation.
    * Step 2: Custom design logo upload with preview directly to Supabase storage.
    * Step 3: Dynamic quote summary and print specifications.
  * Implement `/checkout/payment`: Australian delivery address verification, order confirmation, and database mutations.
* [ ] **Phase 7: Buyer Portal & Live Order Tracking**
  * Implement `/dashboard`: Overview metrics, recent bulk orders, re-order shortcuts, company profile.
  * Implement `/dashboard/orders/[id]`: Visual manufacturing & logistics timeline, Australian freight tracking number, custom artwork proof preview.
* [ ] **Phase 8: Admin Management Portal**
  * Implement `/admin`: High-level metrics, pending orders, registrations, inventory alerts.
  * Implement `/admin/orders`: Order management, custom design asset review and download, status updates.
  * Implement `/admin/catalog`: Product & pricing tier inventory management.
  * Implement `/admin/logistics`: Australian freight dispatch carrier & tracking manager.
* [ ] **Phase 9: Quality Assurance, RLS Verification & Hostinger Deployment Prep**
  * Conduct RLS penetration testing (verifying buyer isolation).
  * Build production bundle verification (`npm run build`).
  * Hostinger Node.js Web App deployment guide.
