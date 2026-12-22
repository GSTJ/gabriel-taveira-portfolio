export const routing = {
  // A list of all locales that are supported
  locales: ["en-US", "pt-BR"],

  localeDetection: true,
  // If this locale is matched, pathnames work without a prefix (e.g. `/about`)
  defaultLocale: "en-US",

  localePrefix: "always",

  /**
   * The pages declare their own hreflang (`metadata.ts`), and the sitemap
   * repeats it. next-intl's `Link` header is a third copy that disagrees: its
   * x-default is `/`, a redirect, where the pages say `/en-US`.
   */
  alternateLinks: false,
} as const;
