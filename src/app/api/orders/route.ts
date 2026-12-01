import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { requireAuth } from "@/lib/security/authorize";
import { containsSqlInjection, sanitizeHtml } from "@/lib/security/sanitizer";
import { assertSafeIdentifier, assertSafeTable, SafeDatabaseError } from "@/lib/security/safeDb";
import { securityLogger } from "@/lib/security/auditLogger";
import { isSupabaseConfigured } from "@/lib/security/serverAuthStore";
import { createClient } from "@/lib/supabase/server";
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from "@/lib/mockData";
import { getTierForQuantity } from "@/lib/utils";
import type { Order, Product, ShippingAddress } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    allowedRoles: ["buyer", "admin", "super_admin", "operations_manager", "sales_manager"],
    tier: "api",
    enforceCsrf: false,
  });
  if (!auth.ok) return auth.response;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const ordersTable = assertSafeTable("orders");
      const { data, error } = await supabase
        .from(ordersTable)
        .select("id, buyer_id, status, total_amount, shipping_address, tracking_number, created_at")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return NextResponse.json(
          { success: true, orders: data },
          { status: 200, headers: { ...auth.rateHeaders, "Cache-Control": "no-store" } }
        );
      }
    } catch {
      // Fallback to scoped baseline data
    }
  }

  const scopedOrders =
    auth.session.role === "buyer"
      ? INITIAL_ORDERS.filter((o) => o.buyer_id === auth.session.sub)
      : INITIAL_ORDERS;

  return NextResponse.json(
    { success: true, orders: scopedOrders },
    { status: 200, headers: { ...auth.rateHeaders, "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, {
    allowedRoles: ["buyer"],
    tier: "api",
    requireApprovedAccount: true,
    enforceCsrf: true,
  });
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: auth.rateHeaders }
    );
  }

  try {
    const productId = assertSafeIdentifier(String(body.productId || ""), "productId");
    const quantityRaw = Number(body.quantity);
    if (!Number.isInteger(quantityRaw) || quantityRaw <= 0 || quantityRaw > 10_000_000) {
      return NextResponse.json(
        { success: false, error: "Order quantity must be a positive integer." },
        { status: 400, headers: auth.rateHeaders }
      );
    }

    const rawAddress = (body.shippingAddress || {}) as Partial<ShippingAddress>;
    const ALLOWED_STATES = new Set(["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"]);
    const addressFields = [
      rawAddress.company_name,
      rawAddress.abn,
      rawAddress.recipient_name,
      rawAddress.street_address,
      rawAddress.unit_suite,
      rawAddress.suburb_city,
      rawAddress.state,
      rawAddress.postcode,
      rawAddress.phone,
      rawAddress.delivery_notes,
      typeof body.customInstructions === "string" ? body.customInstructions : "",
      typeof body.artworkFileName === "string" ? body.artworkFileName : "",
    ];

    for (const field of addressFields) {
      if (typeof field === "string" && containsSqlInjection(field)) {
        securityLogger.log({
          type: "SQL_INJECTION_BLOCKED",
          severity: "critical",
          ip: auth.ip,
          path: "/api/orders",
          method: "POST",
          description: "Blocked SQL injection payload in order submission.",
        });
        return NextResponse.json(
          { success: false, error: "Security Alert: Illegal syntax detected in order fields." },
          { status: 400, headers: auth.rateHeaders }
        );
      }
    }

    if (
      !rawAddress.company_name ||
      !rawAddress.recipient_name ||
      !rawAddress.street_address ||
      !rawAddress.suburb_city ||
      !rawAddress.state ||
      !ALLOWED_STATES.has(rawAddress.state) ||
      !rawAddress.postcode ||
      !rawAddress.phone
    ) {
      return NextResponse.json(
        { success: false, error: "Complete shipping address details are required." },
        { status: 400, headers: auth.rateHeaders }
      );
    }

    // Look up authoritative product & pricing tier on the server (never trust client-calculated totals)
    let authoritativeProduct: Product | undefined = INITIAL_PRODUCTS.find((p) => p.id === productId);

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: dbProd } = await supabase
        .from(assertSafeTable("products"))
        .select("id, name, category, material, description, base_price, moq, stock_status, image_url, is_active")
        .eq("id", productId)
        .eq("is_active", true)
        .single();

      if (dbProd) {
        const { data: tiers } = await supabase
          .from(assertSafeTable("bulk_pricing_tiers"))
          .select("id, product_id, min_qty, max_qty, price_per_unit")
          .eq("product_id", productId);
        authoritativeProduct = {
          ...(dbProd as Product),
          bulk_pricing_tiers: tiers || [],
        };
      }
    }

    if (!authoritativeProduct) {
      return NextResponse.json(
        { success: false, error: "Selected product is unavailable." },
        { status: 404, headers: auth.rateHeaders }
      );
    }

    if (quantityRaw < authoritativeProduct.moq) {
      return NextResponse.json(
        {
          success: false,
          error: `Minimum order quantity is ${authoritativeProduct.moq.toLocaleString()} units.`,
        },
        { status: 400, headers: auth.rateHeaders }
      );
    }

    const { tierPrice } = getTierForQuantity(
      authoritativeProduct.bulk_pricing_tiers || [],
      quantityRaw,
      authoritativeProduct.base_price
    );
    const totalAmount = Number((tierPrice * quantityRaw).toFixed(2));

    const safeAddress: ShippingAddress = {
      company_name: sanitizeHtml(String(rawAddress.company_name).trim()),
      abn: rawAddress.abn ? sanitizeHtml(String(rawAddress.abn).trim()) : undefined,
      recipient_name: sanitizeHtml(String(rawAddress.recipient_name).trim()),
      street_address: sanitizeHtml(String(rawAddress.street_address).trim()),
      unit_suite: rawAddress.unit_suite
        ? sanitizeHtml(String(rawAddress.unit_suite).trim())
        : undefined,
      suburb_city: sanitizeHtml(String(rawAddress.suburb_city).trim()),
      state: rawAddress.state as ShippingAddress["state"],
      postcode: sanitizeHtml(String(rawAddress.postcode).trim()),
      phone: sanitizeHtml(String(rawAddress.phone).trim()),
      delivery_notes: rawAddress.delivery_notes
        ? sanitizeHtml(String(rawAddress.delivery_notes).trim())
        : undefined,
    };

    const safeFileName =
      typeof body.artworkFileName === "string"
        ? body.artworkFileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120)
        : null;
    const safeInstructions =
      typeof body.customInstructions === "string"
        ? sanitizeHtml(body.customInstructions.trim().slice(0, 1000))
        : null;

    const newOrderId = `ord-${randomBytes(4).toString("hex")}-au`;
    const trackingNumber = `STAR-AU-${randomBytes(4).toString("hex").toUpperCase()}`;

    const createdOrder: Order = {
      id: newOrderId,
      buyer_id: auth.session.sub,
      status: "pending",
      total_amount: totalAmount,
      shipping_address: safeAddress,
      tracking_number: trackingNumber,
      created_at: new Date().toISOString(),
      order_items: [
        {
          id: `item-${randomBytes(4).toString("hex")}`,
          order_id: newOrderId,
          product_id: authoritativeProduct.id,
          quantity: quantityRaw,
          unit_price: tierPrice,
          custom_design_path: safeFileName
            ? `custom-designs/${auth.session.sub}/${safeFileName}`
            : null,
          custom_instructions: safeInstructions,
          products: authoritativeProduct,
        },
      ],
    };

    // Persist to Supabase under user RLS session when configured
    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: insertedOrder, error: orderError } = await supabase
        .from(assertSafeTable("orders"))
        .insert({
          buyer_id: auth.session.sub,
          status: "pending",
          total_amount: totalAmount,
          shipping_address: safeAddress,
          tracking_number: trackingNumber,
        })
        .select("id, buyer_id, status, total_amount, shipping_address, tracking_number, created_at")
        .single();

      if (orderError) {
        return NextResponse.json(
          { success: false, error: orderError.message },
          { status: 403, headers: auth.rateHeaders }
        );
      }

      if (insertedOrder) {
        createdOrder.id = insertedOrder.id;
        createdOrder.created_at = insertedOrder.created_at;
        await supabase.from(assertSafeTable("order_items")).insert({
          order_id: insertedOrder.id,
          product_id: authoritativeProduct.id,
          quantity: quantityRaw,
          unit_price: tierPrice,
          custom_design_path: createdOrder.order_items?.[0]?.custom_design_path || null,
          custom_instructions: safeInstructions,
        });
      }
    }

    securityLogger.log({
      type: "ORDER_CREATED",
      severity: "low",
      ip: auth.ip,
      path: "/api/orders",
      method: "POST",
      description: `Verified B2B order ${createdOrder.id} created for buyer ${auth.session.sub} ($${totalAmount.toFixed(2)}).`,
    });

    return NextResponse.json(
      { success: true, order: createdOrder },
      { status: 201, headers: { ...auth.rateHeaders, "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof SafeDatabaseError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400, headers: auth.rateHeaders }
      );
    }
    return NextResponse.json(
      { success: false, error: "Unable to process order request." },
      { status: 500, headers: auth.rateHeaders }
    );
  }
}
