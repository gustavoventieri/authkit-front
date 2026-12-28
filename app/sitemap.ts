import type { MetadataRoute } from "next";
import { routes } from "@/config/app";
import { env } from "@/config/env";

/** Páginas públicas que valem a pena aparecer em buscadores. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: routes.signIn, priority: 1 },
    { path: routes.signUp, priority: 0.8 },
    { path: routes.terms, priority: 0.3 },
    { path: routes.privacy, priority: 0.3 },
  ];

  return pages.map(({ path, priority }) => ({
    url: `${env.NEXT_PUBLIC_SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority,
  }));
}
