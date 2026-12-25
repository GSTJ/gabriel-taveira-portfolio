import {
  configureTelemetry,
  loadTelemetry,
} from "@/components/observability/telemetry";

/**
 * Without a `.env` the PostHog client is a no-op, so a clone boots
 * unchanged. Vercel injects both `VERCEL_*` values; locally the environment
 * is `development`.
 */
configureTelemetry({
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development",
  release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
});

/**
 * Next runs this file before hydration. The PostHog SDK used to load right
 * here, on every route, fighting the fonts and the first paint for the
 * network and the main thread. Now it waits for `load`, two quiet seconds and
 * an idle main thread. The first pageview is still recorded: posthog-js
 * captures the current page when it initialises.
 */
const run = () => {
  void loadTelemetry();
};

const start = () => {
  setTimeout(() => {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(run, { timeout: 3000 });
    } else {
      run();
    }
  }, 2000);
};

if (document.readyState === "complete") start();
else window.addEventListener("load", start, { once: true });
