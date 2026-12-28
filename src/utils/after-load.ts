/** How long after DOMContentLoaded `load` gets before we stop waiting. */
const LIMIT_MS = 10_000;

/**
 * Runs `run` at `load`, or `LIMIT_MS` after DOMContentLoaded if that comes
 * first: one hanging request (an analytics host, say) holds `load` for 30 s
 * or more. Returns a cancel.
 */
export const afterLoad = (run: () => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = () => {
    clearTimeout(timer);
    removeEventListener("load", done);
    removeEventListener("DOMContentLoaded", arm);
  };
  const done = () => {
    cancel();
    run();
  };
  const arm = () => {
    const [page] = performance.getEntriesByType("navigation");
    const parsed = (page as PerformanceNavigationTiming | undefined)
      ?.domContentLoadedEventStart;
    // Zero until the event fires, and late callers only get what's left.
    const waited = parsed ? performance.now() - parsed : 0;
    timer = setTimeout(done, LIMIT_MS - waited);
  };

  if (document.readyState === "complete") {
    run();
  } else {
    addEventListener("load", done);
    if (document.readyState === "loading") {
      addEventListener("DOMContentLoaded", arm);
    } else {
      arm();
    }
  }
  return cancel;
};
