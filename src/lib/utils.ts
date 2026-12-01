import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getTierForQuantity(
  tiers: { min_qty: number; max_qty: number | null; price_per_unit: number }[],
  qty: number,
  basePrice: number
): { tierPrice: number; savingsPercent: number } {
  if (!tiers || tiers.length === 0) {
    return { tierPrice: basePrice, savingsPercent: 0 };
  }

  // Find tier where min_qty <= qty and (max_qty is null or qty <= max_qty)
  const matched = tiers.find(
    (t) => qty >= t.min_qty && (t.max_qty === null || qty <= t.max_qty)
  );

  if (matched) {
    const savings = Math.max(0, Math.round(((basePrice - matched.price_per_unit) / basePrice) * 100));
    return { tierPrice: matched.price_per_unit, savingsPercent: savings };
  }

  return { tierPrice: basePrice, savingsPercent: 0 };
}
