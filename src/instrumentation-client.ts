import {
  configureTelemetry,
  loadTelemetry,
  opened,
} from "@/components/observability/telemetry";
import { afterLoad } from "@/utils/after-load";

const GTM_ID = "G-1S8PR4TDYM";

/** Names the site in Cloudflare Web Analytics. Public by design. */
const CLOUDFLARE_BEACON_TOKEN = "d83a937b668e4633be0abd5ab8532d21";

/**
 * Without a `.env` the PostHog client is a no-op, so a clone boots
 * unchanged. Vercel injects both `VERCEL_*` values; locally the environment
 * is `development`.
 */
configureTelemetry({
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development",
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
  // No surveys here, yet posthog-js fetches surveys.js (~50 KB on the wire)
  // on every visit even when the project has them off. Remove to run one.
  posthogOptions: { disable_surveys: true },
});

/**
 * Google's tag: the same container and dataLayer push that
 * @next/third-parties' GoogleTagManager made. `gtm.start` is stamped now, so
 * GA still times the visit from navigation; only the 180 KB script waits.
 */
const tagWindow = window as Window & { dataLayer?: Record<string, unknown>[] };
tagWindow.dataLayer ??= [];
tagWindow.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

const loadGoogleTag = () => {
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(script);
};

/**
 * Cloudflare Web Analytics. Cloudflare adds this tag to the HTML by itself, but
 * not to pages sent with `no-transform` (next.config.ts). Where it still does,
 * the second copy to run exits without counting. Cloudflare rejects hits from
 * other domains, so only production loads it.
 */
const loadCloudflareBeacon = () => {
  if (process.env.NEXT_PUBLIC_VERCEL_ENV !== "production") return;
  const script = document.createElement("script");
  script.type = "module";
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.dataset.cfBeacon = JSON.stringify({ token: CLOUDFLARE_BEACON_TOKEN });
  document.head.append(script);
};

/**
 * Next runs this file before hydration. Both analytics SDKs (~280 KB of
 * script together) used to load right here or right after hydration, on
 * every route, fighting the fonts and the first paint for the network and
 * the main thread. Now they wait for `load`, two quiet seconds and an idle
 * main thread. The first pageview is still recorded: posthog-js captures the
 * current page when it initialises, and gtm.js reads the queued push.
 */
const run = () => {
  loadGoogleTag();
  loadCloudflareBeacon();
  void loadTelemetry();
};

const start = async () => {
  // Prerendered pages load long before anyone opens them, or never are.
  await opened();
  setTimeout(() => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(run, { timeout: 3000 });
    } else {
      run();
    }
  }, 2000);
};

afterLoad(start);
