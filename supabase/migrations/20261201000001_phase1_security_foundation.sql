-- ==============================================================================
-- GREENWAVE ENTERPRISE - PHASE 1 SECURITY FOUNDATION MIGRATION
-- Versioned SQL Migration: Multi-Role RBAC, Organisations, Persistent Audit Logs,
-- Privilege Escalation Prevention & Strict Row-Level Security (RLS)
-- ==============================================================================

-- 1. EXPAND USER ROLES FOR GLOBAL HYBRID B2B MODEL
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'supplier';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'manufacturer';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'distributor';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'sales_manager';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'operations_manager';
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'super_admin';

-- 2. GLOBAL ORGANISATIONS (COMPANIES & MEMBERS)
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    company_type TEXT NOT NULL DEFAULT 'buyer' CHECK (
        company_type IN ('buyer', 'supplier', 'manufacturer', 'distributor', 'internal')
    ),
    country_code CHAR(2) NOT NULL DEFAULT 'AU',
    iso_currency CHAR(3) NOT NULL DEFAULT 'AUD',
    tax_id TEXT, -- ABN / VAT / EIN / GST
    verification_status public.buyer_approval_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.company_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    member_role TEXT NOT NULL DEFAULT 'member' CHECK (
        member_role IN ('owner', 'procurement_lead', 'member', 'viewer')
    ),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (company_id, user_id)
);

-- 3. PERSISTENT SECURITY & BUSINESS AUDIT TABLES
CREATE TABLE IF NOT EXISTS public.security_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    client_ip TEXT NOT NULL,
    request_path TEXT NOT NULL,
    http_method TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. ENABLE RLS ON ALL EXISTING AND NEW TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

-- 5. HARDENED ROLE & PRIVILEGE HELPER FUNCTIONS (search_path = '')
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role::text IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role::text IN ('sales_manager', 'operations_manager', 'admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '';

CREATE OR REPLACE FUNCTION public.is_company_member(target_company_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.company_members
    WHERE company_id = target_company_id
      AND user_id = auth.uid()
      AND is_active = true
  );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '';

-- 6. PREVENT PROFILE SELF-ESCALATION & SECURE SIGNUP PROVISIONING
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.approval_status IS DISTINCT FROM OLD.approval_status) THEN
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

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, approval_status, company_name, contact_name, abn)
  VALUES (
    NEW.id,
    'buyer'::public.user_role,
    'pending'::public.buyer_approval_status,
    COALESCE(NEW.raw_user_meta_data->>'company_name', 'Enterprise Buyer'),
    NEW.raw_user_meta_data->>'contact_name',
    NEW.raw_user_meta_data->>'abn'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- 7. ISOLATION RLS POLICIES FOR ORGANISATIONS & AUDIT TABLES

-- Companies: Members can view their own organisation; staff/admins can manage
DROP POLICY IF EXISTS "Members can view own company" ON public.companies;
CREATE POLICY "Members can view own company" ON public.companies
    FOR SELECT USING (
        public.is_company_member(id) OR public.is_staff()
    );

DROP POLICY IF EXISTS "Admins manage companies" ON public.companies;
CREATE POLICY "Admins manage companies" ON public.companies
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Company Members: Users see memberships only for their own companies; admins manage all
DROP POLICY IF EXISTS "Members view own company roster" ON public.company_members;
CREATE POLICY "Members view own company roster" ON public.company_members
    FOR SELECT USING (
        user_id = auth.uid() OR public.is_company_member(company_id) OR public.is_staff()
    );

DROP POLICY IF EXISTS "Admins manage company members" ON public.company_members;
CREATE POLICY "Admins manage company members" ON public.company_members
    FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Security Events: Strictly Admin read-only (service_role inserts server-side)
DROP POLICY IF EXISTS "Admins view security events" ON public.security_events;
CREATE POLICY "Admins view security events" ON public.security_events
    FOR SELECT USING (public.is_admin());

-- Audit Events: Strictly Admin read-only
DROP POLICY IF EXISTS "Admins view audit events" ON public.audit_events;
CREATE POLICY "Admins view audit events" ON public.audit_events
    FOR SELECT USING (public.is_admin());

