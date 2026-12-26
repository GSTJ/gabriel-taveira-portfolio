/**
 * What "Try again" does on the error pages. A script file that failed to load
 * stays failed until a reload: webpack and React both remember it, so `reset`
 * would land right back on the error. Anything else renders again in place.
 */
export const tryAgain = (error: Error, reset: () => void) =>
  error.name === "ChunkLoadError" ? () => location.reload() : reset;
