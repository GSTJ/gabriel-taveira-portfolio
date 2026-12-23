import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";

import ogImages from "./og-images.json";
import { routing } from "./routing";
import { SITE_URL } from "./site";

type Locale = (typeof routing.locales)[number];
type Card = Exclude<keyof typeof ogImages, "inputs">;

/**
 * A page's share card, rendered by `scripts/get-og.js`. Chat apps and social
 * sites cache a card by its URL, so the URL carries the image's hash and a
 * redrawn card is fetched again.
 */
export const ogImageUrl = (card: Card, locale: string) =>
  `${SITE_URL}/og/${card}-${locale}.png?v=${ogImages[card][locale as Locale]}`;

/** Every locale's URL for one path, plus the one for everybody else. */
export const hreflang = (path: string) => ({
  "x-default": `${SITE_URL}/${routing.defaultLocale}${path}`,
  ...Object.fromEntries(
    routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`]),
  ),
});

/**
 * Canonical, hreflang, Open Graph and Twitter for one page. Next replaces a
 * parent's `openGraph` or `twitter` object wholesale when a child sets either,
 * so every page builds the full set here instead of patching one field.
 */
export async function pageMetadata({
  locale,
  path = "",
  card = "home",
  title,
  description,
}: {
  locale: string;
  /** After the locale, with a leading slash: "/resume". Empty for home. */
  path?: string;
  /** Which share card the page wears. The home one unless it has its own. */
  card?: Card;
  title: string;
  description: string;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  const url = `${SITE_URL}/${locale}${path}`;
  const image = {
    url: ogImageUrl(card, locale),
    type: "image/png",
    width: 1200,
    height: 630,
    alt: `Gabriel Taveira, ${t("jobTitle")}`,
  };

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: hreflang(path),
    },
    /** Lets results show the card large and quote as much as they need. */
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
    openGraph: {
      type: "profile",
      url,
      siteName: "Gabriel Taveira",
      title,
      description,
      locale: locale.replace("-", "_"),
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => l.replace("-", "_")),
      images: [image],
      firstName: "Gabriel",
      lastName: "Taveira",
      username: "gabrieltaveira",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
      creator: "@gabrieltaveira",
    },
  };
}
