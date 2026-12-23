import type { MetadataRoute } from "next";

import { SITE_UPDATED } from "@/env";
import { hreflang } from "@/utils/metadata";
import { routing } from "@/utils/routing";
import { SITE_URL } from "@/utils/site";

/** Every indexable page, by its path after the locale. `/security` is unlisted. */
const PAGES = [
  { path: "", changeFrequency: "monthly", priority: 1 },
  { path: "/resume", changeFrequency: "monthly", priority: 0.8 },
  { path: "/links", changeFrequency: "yearly", priority: 0.6 },
] as const;

/**
 * `lastModified` is the deployed commit's date. It used to be the time of the
 * daily rebuild, and Google stops reading `lastmod` on a site where every page
 * claims to change every day.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.flatMap((locale) =>
    PAGES.map(({ path, ...page }) => ({
      ...page,
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: SITE_UPDATED,
      alternates: { languages: hreflang(path) },
    })),
  );
}
