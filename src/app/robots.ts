import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/catalog", "/product/", "/login", "/register"],
        disallow: ["/admin", "/admin/", "/api/", "/dashboard", "/checkout/"],
      },
    ],
  };
}

