import type {
  BaseObservabilityOptions,
  ObservabilityClient,
} from "magic-observability";

let options: BaseObservabilityOptions = {};
let client: Promise<ObservabilityClient> | undefined;

/** Set from `instrumentation-client.ts`, the one file allowed to read env. */
export const configureTelemetry = (next: BaseObservabilityOptions) => {
  options = next;
};

/**
 * Loads posthog-js and initialises it, once. The SDK is too big for the bundle
 * every route parses before first paint, so it is a dynamic import and ships
 * as its own chunk. `instrumentation-client.ts` calls this once the page has
 * loaded and the main thread is idle. With no `NEXT_PUBLIC_POSTHOG_KEY` the
 * client is a no-op.
 */
export const loadTelemetry = () =>
  (client ??= import("./posthog").then((module) =>
    module.createTelemetry(options),
  ));

const later = (use: (client: ObservabilityClient) => void) => {
  void loadTelemetry().then(use);
};

/**
 * The client for code that runs before the SDK has loaded, such as an error
 * boundary: each call waits for the import, so an early error is still
 * reported, just a moment later.
 */
export const telemetry: ObservabilityClient = {
  enabled: true,
  disabledReason: null,
  capture: (event, properties) => later((c) => c.capture(event, properties)),
  captureError: (error, context) =>
    later((c) => c.captureError(error, context)),
  identify: (id, properties) => later((c) => c.identify(id, properties)),
  reset: () => later((c) => c.reset()),
  register: (properties) => later((c) => c.register(properties)),
  flush: async () => {},
  shutdown: async () => {},
};
