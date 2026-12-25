import type { BaseObservabilityOptions } from "magic-observability";

import {
  createClientFacade,
  disabledClient,
  mergeContext,
  resolveConfig,
} from "magic-observability";
import {
  AnalyticsExtensions,
  ErrorTrackingExtensions,
} from "posthog-js/dist/extension-bundles";
import { posthog } from "posthog-js/dist/module.slim";

/**
 * PostHog's slim build plus the two extension bundles this site uses:
 * autocapture and pageviews, and exceptions with parsed stacks. The default
 * `posthog-js` entry, which `magic-observability/web` imports, also carries
 * replay, surveys, flags, experiments, logs and the toolbar. Those are off in
 * the project, and switching one on there does nothing until its bundle is
 * added here. The options match `magic-observability/web`.
 *
 * Always import posthog-js from this path: any import of the plain package
 * puts the full build back next to this one.
 */
export const createTelemetry = (options: BaseObservabilityOptions) => {
  const config = resolveConfig(options, undefined, undefined);
  if (!config.ok) return disabledClient(config.reason, options);

  posthog.init(config.key, {
    api_host: config.host,
    defaults: "2026-05-30",
    capture_exceptions: true,
    __extensionClasses: { ...AnalyticsExtensions, ...ErrorTrackingExtensions },
  });
  posthog.register(
    mergeContext({
      environment: options.environment,
      release: options.release,
    }),
  );

  return createClientFacade(
    {
      capture: (event, properties) => posthog.capture(event, properties),
      captureError: (error, properties) =>
        posthog.captureException(error, properties),
      identify: (id, properties) => posthog.identify(id, properties),
      reset: () => posthog.reset(),
      register: (properties) => posthog.register(properties),
      flush: async () => {},
      shutdown: async () => {},
    },
    options,
  );
};
