import type { MetadataRoute } from "next";

import { THEME_COLORS } from "@/components/portfolio/ui/theme";
import en from "@/i18n/locales/en-US.json";

/**
 * Icons and a name for Android, Chrome and anything else that saves the site
 * to a home screen. `display: browser` because it is a site, not an app: it
 * opens in a tab and nothing offers to install it. The icons come from
 * `scripts/get-icons.js`.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gabriel Taveira",
    short_name: "Gabriel",
    description: en.common.footer.tagline,
    lang: "en-US",
    start_url: "/",
    display: "browser",
    background_color: THEME_COLORS.light,
    theme_color: THEME_COLORS.light,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
