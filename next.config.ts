import type { NextConfig } from "next";

import { execSync } from "node:child_process";

import withNextIntl from "next-intl/plugin";

import { routing } from "./src/utils/routing";

const createNextIntl = withNextIntl(
  // This is the default (also the `src` folder is supported out of the box)
  "./src/i18n/index.ts",
);

/**
 * Applied to every response. None of these depend on the page, so they live
 * here rather than in the middleware, which only does locale routing.
 *
 * No `Content-Security-Policy` yet. The page loads GTM, Google Fonts, PostHog
 * and Vercel Analytics, so a useful policy is an allowlist that has to be
 * verified against the real deploy, not a line added blind. `frame-ancestors`
 * is the part worth having today and `X-Frame-Options` already covers it.
 */
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

/**
 * Vercel's own default for a prerendered page plus `no-transform`, which keeps
 * Cloudflare from rewriting the HTML. Its rewrites, like email obfuscation,
 * strip the ETag even from a page with nothing to rewrite, so every repeat visit
 * downloaded the page again instead of getting a 304. The ETag changes with
 * every build and with the live numbers in the daily rebuild, so the 304 is for
 * visits in between.
 *
 * Cloudflare can't add its Web Analytics beacon to these pages either, so
 * instrumentation-client.ts loads it.
 *
 * Vercel caches and revalidates these pages from their `revalidate`, never from
 * this header.
 */
const HTML_CACHE_CONTROL = "public, max-age=0, must-revalidate, no-transform";

/**
 * When the site last changed: the deployed commit's date, so the footer's
 * "Updated" line moves with every deploy and never needs a hand edit. Falls
 * back to build time where git isn't available.
 */
const lastCommitDate = () => {
  try {
    return execSync("git log -1 --format=%cI", { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
};

const nextConfig = {
  env: { SITE_UPDATED: lastCommitDate() || new Date().toISOString() },
  devIndicators: false,
  reactCompiler: true,
  /** `X-Powered-By: Next.js` tells an attacker which CVEs to try. */
  poweredByHeader: false,
  /**
   * An address under a locale that no route owns gets that locale's 404.
   * `fallback` runs after every page and file has had its turn, so a new page
   * needs nothing here.
   *
   * Next answers a form POST to a static page by rendering it with a 200. A
   * request with a body has a `content-type`, so `missing` leaves those to
   * Next's own 404.
   */
  rewrites: () =>
    Promise.resolve({
      fallback: [
        {
          source: `/:locale(${routing.locales.join("|")})/:path+`,
          destination: "/:locale/missing",
          missing: [{ type: "header", key: "content-type" }],
        },
      ],
    }),
  headers: () =>
    Promise.resolve([
      { source: "/(.*)", headers: SECURITY_HEADERS },
      {
        source: `/:locale(${routing.locales.join("|")})/:path*`,
        /**
         * Only a browser opening a page sends this. Cloudflare can't re-encode
         * a `no-transform` response, so a client without Brotli would get the
         * page uncompressed, and every browser that sends this has Brotli.
         */
        has: [{ type: "header", key: "sec-fetch-dest", value: "document" }],
        headers: [{ key: "Cache-Control", value: HTML_CACHE_CONTROL }],
      },
      {
        source: "/security",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet",
          },
        ],
      },
      {
        source: "/:locale/security",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet",
          },
        ],
      },
    ]),
  experimental: {
    /**
     * Next inlines critical CSS with a literal `require("critters")` in
     * `postProcessHTML`, so that specifier has to keep resolving. critters is
     * deprecated, so package.json aliases the name to `beasties`, the fork the
     * Nuxt team took over. Both builds produce byte-identical inlined CSS.
     *
     * When Next starts requiring `beasties` by name, drop the alias and depend
     * on it directly.
     */
    optimizeCss: true,
    /**
     * A page's CSS is 5 to 16 KB gzipped, so it ships inside the HTML as
     * <style> instead of render-blocking <link>s. Lighthouse mobile put those
     * links at ~460 ms of blocked first paint.
     */
    inlineCss: true,
    /**
     * Each page gets only its own CSS. By default Next merges every CSS module
     * into one file, and `inlineCss` then puts the home page's styles in the
     * HTML of every other page.
     */
    cssChunking: false,
    /**
     * TypeScript 7 ships the native compiler and no `lib/typescript.js`, so
     * Next has to spawn the `tsc` binary instead of importing the compiler API.
     * Without this the build fails with E1150 before it compiles anything.
     */
    useTypeScriptCli: true,
  },
  /** Typecheck via `tsc`, not as part of the build */
  typescript: { ignoreBuildErrors: true },
} satisfies NextConfig;

export default createNextIntl(nextConfig);
