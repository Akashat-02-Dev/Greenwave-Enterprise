"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Product, BulkPricingTier, ShippingAddress } from "@/types/database";
import { getTierForQuantity } from "@/lib/utils";

export interface CustomArtwork {
  fileName: string;
  fileSize: number;
  previewUrl: string | null;
  instructions: string;
}

export interface QuoteItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  artwork: CustomArtwork | null;
}

interface QuoteContextType {
  activeItem: QuoteItem | null;
  shippingAddress: ShippingAddress;
  setShippingAddress: React.Dispatch<React.SetStateAction<ShippingAddress>>;
  startQuote: (product: Product, initialQty?: number) => void;
  updateQuantity: (qty: number) => void;
  setArtwork: (artwork: CustomArtwork | null) => void;
  calculateTierPrice: (qty: number) => { unitPrice: number; savingsPercent: number };
  clearQuote: () => void;
}

const DEFAULT_SHIPPING: ShippingAddress = {
  recipient_name: "Liam O'Connor",
  company_name: "Sydney Eco-Hospitality Group",
  abn: "51 824 753 556",
  street_address: "Level 4, 180 George Street",
  unit_suite: "Suite 402",
  suburb_city: "Sydney",
  state: "NSW",
  postcode: "2000",
  phone: "+61 2 9234 5678",
  delivery_notes: "Dock access via Pitt Street.",
};

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);

export function QuoteProvider({ children }: { children: React.ReactNode }) {
  const [activeItem, setActiveItem] = useState<QuoteItem | null>(null);
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>(DEFAULT_SHIPPING);

  // Restore active quote if any from session
  useEffect(() => {
    const saved = sessionStorage.getItem("greenwave_active_quote");
    if (saved) {
      try {
        setActiveItem(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to restore quote", e);
      }
    }
  }, []);

  const saveActiveItem = (item: QuoteItem | null) => {
    setActiveItem(item);
    if (item) {
      sessionStorage.setItem("greenwave_active_quote", JSON.stringify(item));
    } else {
      sessionStorage.removeItem("greenwave_active_quote");
    }
  };

  const calculateTierPrice = (qty: number) => {
    if (!activeItem) return { unitPrice: 0, savingsPercent: 0 };
    const { tierPrice, savingsPercent } = getTierForQuantity(
      activeItem.product.bulk_pricing_tiers || [],
      qty,
      activeItem.product.base_price
    );
    return { unitPrice: tierPrice, savingsPercent };
  };

  const startQuote = (product: Product, initialQty?: number) => {
    const qty = Math.max(initialQty || product.moq, product.moq);
    const { tierPrice } = getTierForQuantity(
      product.bulk_pricing_tiers || [],
      qty,
      product.base_price
    );

    const newItem: QuoteItem = {
      product,
      quantity: qty,
      unitPrice: tierPrice,
      totalPrice: tierPrice * qty,
      artwork: null,
    };
    saveActiveItem(newItem);
  };

  const updateQuantity = (qty: number) => {
    if (!activeItem) return;
    const cleanQty = Math.max(qty, 1);
    const { tierPrice } = getTierForQuantity(
      activeItem.product.bulk_pricing_tiers || [],
      cleanQty,
      activeItem.product.base_price
    );

    const updated: QuoteItem = {
      ...activeItem,
      quantity: cleanQty,
      unitPrice: tierPrice,
      totalPrice: Number((tierPrice * cleanQty).toFixed(2)),
    };
    saveActiveItem(updated);
  };

  const setArtwork = (artwork: CustomArtwork | null) => {
    if (!activeItem) return;
    const updated: QuoteItem = {
      ...activeItem,
      artwork,
    };
    saveActiveItem(updated);
  };

  const clearQuote = () => {
    saveActiveItem(null);
  };

  return (
    <QuoteContext.Provider
      value={{
        activeItem,
        shippingAddress,
        setShippingAddress,
        startQuote,
        updateQuantity,
        setArtwork,
        calculateTierPrice,
        clearQuote,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuote() {
  const context = useContext(QuoteContext);
  if (!context) {
    throw new Error("useQuote must be used within a QuoteProvider");
  }
  return context;
}
