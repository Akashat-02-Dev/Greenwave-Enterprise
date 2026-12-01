-- ==============================================================================
-- GREENWAVE ENTERPRISE B2B PLATFORM
-- Supabase PostgreSQL Database Schema, Triggers, RLS Policies & Storage
-- ==============================================================================

-- 1. EXTENSIONS & CUSTOM ENUMS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('buyer', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE product_category AS ENUM ('sustainable_bags', 'biodegradable', 'naturadine');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE product_material AS ENUM (
        'jute', 
        'juco', 
        'cotton', 
        'canvas', 
        'hemp', 
        'hessian', 
        'vegetable_starch', 
        'areca', 
        'bagasse', 
        'bamboo'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE stock_status_enum AS ENUM ('in_stock', 'low_stock', 'out_of_stock');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status_enum AS ENUM ('pending', 'manufacturing', 'shipped', 'delivered');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE buyer_approval_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. PROFILES TABLE (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'buyer',
    approval_status buyer_approval_status NOT NULL DEFAULT 'pending',
    company_name TEXT NOT NULL,
    contact_name TEXT,
    abn TEXT, -- Australian Business Number
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. CATEGORIES TAXONOMY TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. RAW BIOMASS MATERIALS TABLE
CREATE TABLE IF NOT EXISTS public.materials (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    origin TEXT,
    compostability TEXT,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. PRODUCTS TABLE (Eco-friendly B2B Catalog)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category product_category NOT NULL DEFAULT 'sustainable_bags',
    material product_material NOT NULL,
    available_materials TEXT[] DEFAULT ARRAY[]::TEXT[],
    description TEXT NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL,
    moq INTEGER NOT NULL DEFAULT 500,
    stock_status stock_status_enum NOT NULL DEFAULT 'in_stock',
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    lead_time TEXT,
    certifications TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. BULK PRICING TIERS TABLE
CREATE TABLE IF NOT EXISTS public.bulk_pricing_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    min_qty INTEGER NOT NULL,
    max_qty INTEGER, -- NULL indicates infinity
    price_per_unit NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. ORDERS TABLE (Core B2B Transactions)
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    status order_status_enum NOT NULL DEFAULT 'pending',
    total_amount NUMERIC(12, 2) NOT NULL,
    shipping_address JSONB NOT NULL,
    tracking_number TEXT, -- Australian freight tracking ID (e.g. StarTrack / Australia Post)
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. ORDER ITEMS TABLE (Line Items & Custom Artwork)
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL,
    custom_design_path TEXT, -- Supabase Storage reference in custom-designs bucket
    custom_instructions TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. ENABLE ROW-LEVEL SECURITY (RLS) ON ALL PUBLIC TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 8. HELPER FUNCTION: Check if requesting user is Admin (search_path hardened)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '';

-- 8B. TRIGGER FUNCTION: Prevent Buyers from self-escalating role or approval_status
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.approval_status IS DISTINCT FROM OLD.approval_status) THEN
    -- Allow changes only from verified admins or privileged server/migration sessions (auth.uid() IS NULL)
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Security Violation: Only verified administrators can modify role or approval status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS enforce_profile_privilege_immutable ON public.profiles;
CREATE TRIGGER enforce_profile_privilege_immutable
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- 9. ROW-LEVEL SECURITY POLICIES

-- Profiles RLS
DROP POLICY IF EXISTS "Buyers can view own profile" ON public.profiles;
CREATE POLICY "Buyers can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Buyers can update own profile" ON public.profiles;
CREATE POLICY "Buyers can update own profile" ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Admins full access profiles" ON public.profiles;
CREATE POLICY "Admins full access profiles" ON public.profiles
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Categories RLS
DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories" ON public.categories
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins full access categories" ON public.categories;
CREATE POLICY "Admins full access categories" ON public.categories
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Materials RLS
DROP POLICY IF EXISTS "Public can view materials" ON public.materials;
CREATE POLICY "Public can view materials" ON public.materials
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins full access materials" ON public.materials;
CREATE POLICY "Admins full access materials" ON public.materials
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Products RLS
DROP POLICY IF EXISTS "Public & Buyers can view active products" ON public.products;
CREATE POLICY "Public & Buyers can view active products" ON public.products
    FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins full catalog access" ON public.products;
CREATE POLICY "Admins full catalog access" ON public.products
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Bulk Pricing Tiers RLS
DROP POLICY IF EXISTS "Anyone can view bulk pricing tiers" ON public.bulk_pricing_tiers;
CREATE POLICY "Anyone can view bulk pricing tiers" ON public.bulk_pricing_tiers
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.products
            WHERE products.id = bulk_pricing_tiers.product_id
            AND products.is_active = true
        )
    );

DROP POLICY IF EXISTS "Admins full access bulk pricing tiers" ON public.bulk_pricing_tiers;
CREATE POLICY "Admins full access bulk pricing tiers" ON public.bulk_pricing_tiers
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Orders RLS
DROP POLICY IF EXISTS "Buyers can view own orders" ON public.orders;
CREATE POLICY "Buyers can view own orders" ON public.orders
    FOR SELECT USING (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "Buyers can insert own orders" ON public.orders;
CREATE POLICY "Buyers can insert own orders" ON public.orders
    FOR INSERT WITH CHECK (
        auth.uid() = buyer_id
        AND status = 'pending'
        AND EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid()
            AND profiles.approval_status = 'approved'
        )
    );

DROP POLICY IF EXISTS "Admins full orders access" ON public.orders;
CREATE POLICY "Admins full orders access" ON public.orders
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Order Items RLS
DROP POLICY IF EXISTS "Buyers can view own order items" ON public.order_items;
CREATE POLICY "Buyers can view own order items" ON public.order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.buyer_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Buyers can insert own order items" ON public.order_items;
CREATE POLICY "Buyers can insert own order items" ON public.order_items
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.orders 
            WHERE orders.id = order_items.order_id 
            AND orders.buyer_id = auth.uid()
            AND orders.status = 'pending'
        )
    );

DROP POLICY IF EXISTS "Admins full order items access" ON public.order_items;
CREATE POLICY "Admins full order items access" ON public.order_items
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 10. AUTH WEBHOOK / TRIGGER FOR AUTOMATIC PROFILE PROVISIONING
-- Always assigns 'buyer' and 'pending' regardless of client-supplied metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, approval_status, company_name, contact_name, abn)
  VALUES (
    NEW.id,
    'buyer'::public.user_role,
    'pending'::public.buyer_approval_status,
    COALESCE(NEW.raw_user_meta_data->>'company_name', 'Australian Enterprise Buyer'),
    NEW.raw_user_meta_data->>'contact_name',
    NEW.raw_user_meta_data->>'abn'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 11. SUPABASE STORAGE BUCKETS & POLICIES SETUP
-- Product Images Bucket (Public)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Custom Designs Bucket (Private)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('custom-designs', 'custom-designs', false)
ON CONFLICT (id) DO NOTHING;

-- Storage Policy: Public Read for product-images
DROP POLICY IF EXISTS "Public Read Product Images" ON storage.objects;
CREATE POLICY "Public Read Product Images" ON storage.objects
    FOR SELECT USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admin All Access Product Images" ON storage.objects;
CREATE POLICY "Admin All Access Product Images" ON storage.objects
    FOR ALL
    USING (bucket_id = 'product-images' AND public.is_admin())
    WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

-- Storage Policy: Isolated Buyer Access for custom-designs
DROP POLICY IF EXISTS "Buyer Insert Own Custom Designs" ON storage.objects;
CREATE POLICY "Buyer Insert Own Custom Designs" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'custom-designs' 
        AND auth.uid() IS NOT NULL 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Buyer Select Own Custom Designs" ON storage.objects;
CREATE POLICY "Buyer Select Own Custom Designs" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'custom-designs' 
        AND auth.uid() IS NOT NULL 
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Admin Global Select Custom Designs" ON storage.objects;
CREATE POLICY "Admin Global Select Custom Designs" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'custom-designs' 
        AND public.is_admin()
    );
