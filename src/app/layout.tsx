import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";
import React, { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { QuoteProvider } from "@/lib/store/QuoteContext";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Greenwave Enterprise | B2B Sustainable Wholesale & Custom Manufacturing Australia",
  description: "Australia's premier B2B procurement platform for natural, biodegradable jute, areca palm leaf, and bamboo products. Wholesale volume pricing, custom branding, and transparent freight tracking.",
  keywords: [
    "Greenwave Enterprise",
    "sustainable wholesale Australia",
    "jute bags bulk",
    "areca palm plates wholesale",
    "bamboo packaging enterprise",
    "eco-friendly procurement Australia",
    "custom printed biodegradable products",
  ],
  openGraph: {
    title: "Greenwave Enterprise | B2B Eco-friendly Wholesale",
    description: "Streamlined bulk purchasing of jute, areca, and bamboo products with custom branding for Australian enterprises.",
    type: "website",
    locale: "en_AU",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/icon.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} h-full scroll-smooth`}>
      <body className="min-h-full flex flex-col font-sans bg-[#F4F8F7] text-[#152423] selection:bg-[#86EFAC] selection:text-[#114C4A]">
        <AuthProvider>
          <QuoteProvider>
            <Suspense fallback={<div className="h-20 bg-white/80" />}>
              <Header />
            </Suspense>
            <main className="flex-1">
              <Suspense fallback={<div className="p-10 text-center text-xs text-stone-500">Loading Greenwave Enterprise...</div>}>
                {children}
              </Suspense>
            </main>
            <Footer />
          </QuoteProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
