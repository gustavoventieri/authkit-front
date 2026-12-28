import type { MetadataRoute } from "next";
import { publicRoutes, routes } from "@/config/app";
import { env } from "@/config/env";

/**
 * Só as telas abertas podem ser rastreadas; a área logada fica de fora (a regra mais específica vence,
 * então os "allow" valem mesmo com o "disallow" de "/").
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: [routes.signIn, routes.signUp, routes.forgotPassword, ...publicRoutes],
      disallow: "/",
    },
    sitemap: `${env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
