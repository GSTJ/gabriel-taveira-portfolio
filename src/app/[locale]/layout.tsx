import type { Metadata, Viewport } from "next";

import { notFound } from "next/navigation";

import { setRequestLocale } from "next-intl/server";

import { ObservabilityProviders } from "@/components/observability/providers";
import {
  BODY_SCRIPT,
  END_SCRIPT,
  HEAD_SCRIPT,
} from "@/components/portfolio/ui/boot";
import { PRERENDER_SCRIPT } from "@/components/portfolio/ui/prerender";
import { THEME_COLORS } from "@/components/portfolio/ui/theme";
import { RETRY_SCRIPT } from "@/utils/retry-scripts";
import { routing } from "@/utils/routing";
import { SITE_URL } from "@/utils/site";

/**
 * Every page re-renders at least daily, so the footer's year and anything
 * counted from today (years in the industry, the work axis) roll over on
 * their own.
 */
export const revalidate = 86400;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Per-scheme browser chrome. An explicit theme repoints both in boot.ts. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

/**
 * What every page shares. Titles, canonicals and cards belong to each page
 * (`pageMetadata`), so the 404 doesn't inherit the home page's.
 */
export const metadata: Metadata = {
  authors: [{ name: "Gabriel Taveira", url: SITE_URL }],
  creator: "Gabriel Taveira",
  publisher: "Gabriel Taveira",
};

const LocaleLayout = async ({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }
  // Lets every page under this layout prerender instead of reading headers.
  setRequestLocale(locale);

  /*
   * `suppressHydrationWarning` covers only <html>: the head script adds `js`
   * and `data-theme` to it before React hydrates.
   */
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script
          // eslint-disable-next-line react/no-danger -- has to be listening before a script file can fail, so it cannot be in one. A static string from retry-scripts.ts, no input.
          dangerouslySetInnerHTML={{ __html: RETRY_SCRIPT }}
        />
        <script
          // eslint-disable-next-line react/no-danger -- must run before first paint, so it cannot wait for a bundle. A static string from boot.ts, no input.
          dangerouslySetInnerHTML={{ __html: HEAD_SCRIPT }}
        />
        <script
          // eslint-disable-next-line react/no-danger -- a page prerendered in the background needs it as it parses, and a click can come before hydration. A static string from prerender.ts, no input.
          dangerouslySetInnerHTML={{ __html: PRERENDER_SCRIPT }}
        />
        {/* Ahrefs Web Analytics: cookieless, the data-key is public. */}
        <script
          src="https://analytics.ahrefs.com/analytics.js"
          data-key="gT3X5WYXoMBK9s8qwl+74Q"
          async
        />
      </head>
      <body>
        <script
          // eslint-disable-next-line react/no-danger -- first in <body>, so the reveal observer is watching before any content is parsed. A static string from boot.ts, no input.
          dangerouslySetInnerHTML={{ __html: BODY_SCRIPT }}
        />
        <ObservabilityProviders>{children}</ObservabilityProviders>
        <script
          // eslint-disable-next-line react/no-danger -- reads the restored scroll before the first paint, so it cannot wait for hydration. A static string from boot.ts, no input.
          dangerouslySetInnerHTML={{ __html: END_SCRIPT }}
        />
      </body>
    </html>
  );
};

export default LocaleLayout;
