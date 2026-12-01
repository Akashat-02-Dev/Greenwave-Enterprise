"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";

export interface BrandLogoProps {
  /**
   * Layout format:
   * - 'emblem': icon circle only (wave + leaf)
   * - 'horizontal': emblem on left, text on right
   * - 'stacked': emblem on top, text below (matches original logo orientation)
   * - 'full': full logo image graphic
   */
  variant?: "emblem" | "horizontal" | "stacked" | "full";
  /**
   * Theme mode for text and accents:
   * - 'light': dark ocean pine text for light backgrounds
   * - 'dark': crisp white and mint text for dark backgrounds (footer/hero)
   */
  theme?: "light" | "dark";
  /**
   * Emblem sizing
   */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /**
   * Optional custom class for outer wrapper
   */
  className?: string;
  /**
   * If provided, wraps logo in a Next.js Link
   */
  href?: string;
  /**
   * Subtitle text override
   */
  subtitle?: string;
  /**
   * Show animated hover effect
   */
  interactive?: boolean;
}

const sizeConfig = {
  xs: { emblemPx: 26, textTitle: "text-base", textSub: "text-[8px]" },
  sm: { emblemPx: 34, textTitle: "text-lg", textSub: "text-[9px]" },
  md: { emblemPx: 44, textTitle: "text-2xl", textSub: "text-[10px]" },
  lg: { emblemPx: 56, textTitle: "text-3xl", textSub: "text-xs" },
  xl: { emblemPx: 84, textTitle: "text-4xl", textSub: "text-sm" },
};

export function BrandLogo({
  variant = "horizontal",
  theme = "light",
  size = "md",
  className = "",
  href = "/",
  subtitle = "Enterprise Australia",
  interactive = true,
}: BrandLogoProps) {
  const cfg = sizeConfig[size];
  const isDark = theme === "dark";

  // Emblem Graphic
  const emblemGraphic = (
    <div
      className={`relative shrink-0 flex items-center justify-center transition-transform duration-300 ${
        interactive ? "group-hover:scale-105" : ""
      }`}
      style={{ width: cfg.emblemPx, height: cfg.emblemPx }}
    >
      <Image
        src="/images/greenwave-emblem.png"
        alt="Greenwave Enterprise Emblem"
        width={cfg.emblemPx * 2}
        height={cfg.emblemPx * 2}
        className="w-full h-full object-contain drop-shadow-sm select-none"
        priority
      />
    </div>
  );

  // Text Lockup
  const textLockup = (
    <div className={`leading-none flex flex-col ${variant === "stacked" ? "items-center text-center mt-2.5" : "text-left"}`}>
      <span
        className={`font-display font-black tracking-tight ${cfg.textTitle} ${
          isDark ? "text-white" : "text-[#114C4A]"
        }`}
        style={{ letterSpacing: "-0.02em" }}
      >
        GREENWAVE
      </span>
      <span
        className={`uppercase font-bold tracking-[0.22em] mt-0.5 ${cfg.textSub} ${
          isDark ? "text-[#57B2B7]" : "text-[#2C797F]"
        }`}
      >
        {subtitle}
      </span>
    </div>
  );

  let content: React.ReactNode;

  if (variant === "emblem") {
    content = emblemGraphic;
  } else if (variant === "stacked") {
    content = (
      <div className={`flex flex-col items-center justify-center ${className}`}>
        {emblemGraphic}
        {textLockup}
      </div>
    );
  } else if (variant === "full") {
    const fullHeight = cfg.emblemPx * 1.5;
    const fullWidth = fullHeight * (1024 / 558);
    content = (
      <div
        className={`relative ${className} transition-transform duration-300 ${interactive ? "group-hover:scale-105" : ""}`}
        style={{ width: fullWidth, height: fullHeight }}
      >
        <Image
          src="/images/greenwave-logo.png"
          alt="Greenwave Enterprise"
          width={fullWidth * 2}
          height={fullHeight * 2}
          className="w-full h-full object-contain drop-shadow-sm select-none"
          priority
        />
      </div>
    );
  } else {
    // Horizontal (default for header/nav)
    content = (
      <div className={`flex items-center gap-3 ${className}`}>
        {emblemGraphic}
        {textLockup}
      </div>
    );
  }

  if (href) {
    return (
      <Link href={href} className="group inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1CAAB8] rounded-xl p-0.5">
        {content}
      </Link>
    );
  }

  return <div className="inline-flex items-center">{content}</div>;
}
