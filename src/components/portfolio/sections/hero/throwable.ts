import { advance, type Body, type Walls } from "./bodies";

/** Same line as hero.module.css: below it the icons are a plain row. */
const CLUSTER = "(width >= 1000px)";
/** A press that travels less than this is a click on the link. */
const CLICK_SLOP = 6;
/** The release speed is read from this last stretch of the drag. */
const FLICK_MS = 80;
const TOP_SPEED = 3600;
/** An icon still moving this fast is caught, not clicked. */
const CATCH_SPEED = 40;
/** How far it leans into its own speed. */
const LEAN = 1 / 110;
const MAX_LEAN = 14;

type Sample = { x: number; y: number; at: number };

type Grab = {
  body: Body;
  item: HTMLElement;
  pointer: number;
  /** Pointer minus icon at the press, so the icon never jumps to the cursor. */
  offsetX: number;
  offsetY: number;
  down: Sample;
  trail: Sample[];
  lifted: boolean;
};

const clamp = (value: number, limit: number) =>
  Math.max(-limit, Math.min(limit, value));

/** Speed over the end of the drag. Held still before letting go means zero. */
const flick = (trail: readonly Sample[], now: number) => {
  const recent = trail.filter((sample) => now - sample.at <= FLICK_MS);
  const [first] = recent;
  const last = recent.at(-1);
  if (!first || !last || last.at === first.at) return { vx: 0, vy: 0 };
  const seconds = (last.at - first.at) / 1000;
  return {
    vx: clamp((last.x - first.x) / seconds, TOP_SPEED),
    vy: clamp((last.y - first.y) / seconds, TOP_SPEED),
  };
};

/**
 * Lets the visitor pick up any icon of the hero's cluster and throw it. The
 * icon follows the pointer from where it was grabbed, keeps the speed it was
 * let go with, shoves its neighbors and springs home. One animation frame
 * loop runs only while something moves. A click that isn't a drag still
 * follows the link, and the keyboard never comes through here.
 *
 * Writes only `translate`, `rotate`, `data-held` (in the hand) and `data-away`
 * (not home yet), and removes them all at rest.
 * Returns the cleanup.
 */
export const makeThrowable = (list: HTMLElement) => {
  const cluster = matchMedia(CLUSTER);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const items = [...list.children].filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );
  const icons = items.map((item) => ({
    item,
    body: {
      homeX: 0,
      homeY: 0,
      radius: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      held: false,
    } as Body,
  }));
  const bodies = icons.map(({ body }) => body);
  const walls: Walls = { left: 0, right: 0 };
  const listeners = new AbortController();
  const { signal } = listeners;

  let grab: Grab | undefined;
  let dragged = false;
  let frame = 0;
  let last = 0;

  const measure = () => {
    for (const { item, body } of icons) {
      body.homeX = item.offsetLeft;
      body.homeY = item.offsetTop;
      body.radius = item.offsetWidth / 2;
    }
    const { left } = list.getBoundingClientRect();
    walls.left = -left;
    walls.right = document.documentElement.clientWidth - left;
  };

  const paint = () => {
    for (const { item, body } of icons) {
      if (body.x === 0 && body.y === 0 && !body.held) {
        item.style.removeProperty("translate");
        item.style.removeProperty("rotate");
        delete item.dataset.away;
      } else {
        const lean = calm.matches ? 0 : clamp(body.vx * LEAN, MAX_LEAN);
        item.style.translate = `calc(-50% + ${body.x.toFixed(2)}px) calc(-50% + ${body.y.toFixed(2)}px)`;
        item.style.rotate = `calc(var(--r) + ${lean.toFixed(2)}deg)`;
        item.dataset.away = "";
      }
    }
  };

  const tick = (now: number) => {
    /** The hand's own speed, eased, so the held icon leans into the drag. */
    if (grab?.lifted) {
      const { vx } = flick(grab.trail, now);
      grab.body.vx += (vx - grab.body.vx) * 0.25;
      if (Math.abs(grab.body.vx) < 1) grab.body.vx = 0;
    }
    const still = advance(bodies, walls, (now - last) / 1000, calm.matches);
    last = now;
    paint();
    const leaning = grab?.lifted === true && grab.body.vx !== 0;
    frame = still && !leaning ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const lift = (held: Grab) => {
    /** Picked up before the arrival landed: the hand wins. */
    for (const item of items) {
      for (const animation of item.getAnimations()) animation.finish();
    }
    held.lifted = true;
    held.body.held = true;
    held.item.dataset.held = "";
    dragged = true;
  };

  const drop = (velocity = { vx: 0, vy: 0 }) => {
    if (!grab) return;
    const { body, item, lifted } = grab;
    grab = undefined;
    if (!lifted) return;
    body.held = false;
    Object.assign(body, calm.matches ? { vx: 0, vy: 0 } : velocity);
    delete item.dataset.held;
    wake();
  };

  /** Back to the plain layout, for the narrow row and on unmount. */
  const reset = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (grab) delete grab.item.dataset.held;
    grab = undefined;
    for (const body of bodies) {
      Object.assign(body, { x: 0, y: 0, vx: 0, vy: 0, held: false });
    }
    paint();
  };

  const onDown = (event: PointerEvent) => {
    dragged = false;
    const modified = event.ctrlKey || event.metaKey || event.shiftKey;
    if (!cluster.matches || event.button !== 0 || modified || grab) return;
    const { target } = event;
    if (!(target instanceof Element)) return;
    const link = target.closest("a");
    const icon = icons.find(({ item }) => item.contains(link));
    if (!link || !icon) return;
    const { item, body } = icon;

    measure();
    const down = { x: event.pageX, y: event.pageY, at: event.timeStamp };
    grab = {
      body,
      item,
      pointer: event.pointerId,
      offsetX: down.x - body.x,
      offsetY: down.y - body.y,
      down,
      trail: [down],
      lifted: false,
    };
    /** Captured by the link, not the list, so a plain click still fires on it. */
    link.setPointerCapture(event.pointerId);
    if (Math.hypot(body.vx, body.vy) > CATCH_SPEED) {
      lift(grab);
      wake();
    }
  };

  const onMove = (event: PointerEvent) => {
    if (grab?.pointer !== event.pointerId) return;
    const { down, body, trail } = grab;
    const travel = Math.hypot(event.pageX - down.x, event.pageY - down.y);
    if (!grab.lifted) {
      if (travel < CLICK_SLOP) return;
      lift(grab);
    }
    trail.push({ x: event.pageX, y: event.pageY, at: event.timeStamp });
    if (trail.length > 24) trail.shift();
    body.x = event.pageX - grab.offsetX;
    body.y = event.pageY - grab.offsetY;
    wake();
  };

  const onUp = (event: PointerEvent) => {
    if (grab?.pointer !== event.pointerId) return;
    drop(flick(grab.trail, event.timeStamp));
  };

  /** The browser took the pointer (a scroll, an alert): let go, no throw. */
  const onLost = (event: PointerEvent) => {
    if (grab?.pointer === event.pointerId) drop();
  };

  /** The click a drag ends with isn't one. A keyboard's has no `detail`. */
  const onClick = (event: MouseEvent) => {
    if (dragged && event.detail !== 0) {
      event.preventDefault();
      event.stopPropagation();
    }
    dragged = false;
  };

  list.addEventListener("pointerdown", onDown, { signal });
  list.addEventListener("pointermove", onMove, { signal });
  list.addEventListener("pointerup", onUp, { signal });
  list.addEventListener("pointercancel", onLost, { signal });
  list.addEventListener("lostpointercapture", onLost, { signal });
  list.addEventListener("click", onClick, { signal, capture: true });
  list.addEventListener("dragstart", (event) => event.preventDefault(), {
    signal,
  });
  cluster.addEventListener("change", reset, { signal });
  window.addEventListener("resize", () => frame && measure(), { signal });

  return () => {
    listeners.abort();
    reset();
  };
};
