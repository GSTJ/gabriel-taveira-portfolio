/**
 * The hero icons as a tiny physics scene: every icon is a disc on a spring to
 * its place in the cluster, and discs that get too close push each other
 * away. Pure numbers, no DOM: throwable.ts feeds it the pointer and paints it.
 */
export type Body = {
  /** Its place in the cluster and its size, in px. */
  homeX: number;
  homeY: number;
  radius: number;
  /** Where it is, relative to home, and how fast it moves (px/s). */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** In the visitor's hand: the pointer places it, the scene can't. */
  held: boolean;
};

/** The window's sides, on the same axis as `homeX`. */
export type Walls = { left: number; right: number };

/** Pull home. Damped at 0.55 of critical, so a throw overshoots once and lands. */
const STIFFNESS = 130;
const DAMPING = 12.5;
/** No bounce at all, for reduced motion. */
const CRITICAL_DAMPING = 2 * Math.sqrt(STIFFNESS);
/** How hard two icons push apart per px of overlap, and the air they keep. */
const PUSH = 1100;
const AIR = 10;
/** What a thrown icon keeps after it hits the side of the window. */
const BOUNCE = 0.55;
/** Small steps, so a slow frame can't make the springs explode. */
const STEP = 1 / 120;
const LONGEST_FRAME = 1 / 30;
/** Under both, an icon is where it's going (px/s, px/s²). */
const STILL_SPEED = 3;
const STILL_PULL = 20;

type Push = { x: number; y: number };

/**
 * The push on one icon from one other. Two icons drawn close together never
 * push at home: their limit is the distance they were placed at.
 */
const pushFrom = (body: Body, other: Body): Push => {
  const homeX = body.homeX - other.homeX;
  const homeY = body.homeY - other.homeY;
  const dx = homeX + body.x - other.x;
  const dy = homeY + body.y - other.y;
  const touching = body.radius + other.radius + AIR;
  const gap = Math.min(touching, Math.hypot(homeX, homeY));
  const distance = Math.hypot(dx, dy) || 1;
  if (distance >= gap) return { x: 0, y: 0 };
  /** The lighter icon gives way. One in the hand never does. */
  const mass = other.radius ** 2;
  const share = other.held ? 1 : mass / (mass + body.radius ** 2);
  const force = (PUSH * (gap - distance) * share) / distance;
  return { x: dx * force, y: dy * force };
};

/** The push on each icon from all the others, read before any of them moves. */
const pushes = (bodies: readonly Body[]) =>
  bodies.map((body) => {
    const total: Push = { x: 0, y: 0 };
    for (const other of bodies) {
      if (other !== body) {
        const push = pushFrom(body, other);
        total.x += push.x;
        total.y += push.y;
      }
    }
    return total;
  });

/** Moves one loose icon by one step. True once it doesn't need another. */
const move = (body: Body, push: Push, walls: Walls, damping: number) => {
  const pullX = push.x - STIFFNESS * body.x - damping * body.vx;
  const pullY = push.y - STIFFNESS * body.y - damping * body.vy;
  body.vx += pullX * STEP;
  body.vy += pullY * STEP;
  body.x += body.vx * STEP;
  body.y += body.vy * STEP;

  const left = walls.left + body.radius - body.homeX;
  const right = walls.right - body.radius - body.homeX;
  /** Turned around, not moved: it may have been let go past the edge. */
  const leaving =
    (body.x < left && body.vx < 0) || (body.x > right && body.vx > 0);
  if (leaving) body.vx *= -BOUNCE;

  return (
    Math.hypot(body.vx, body.vy) < STILL_SPEED &&
    Math.hypot(pullX, pullY) < STILL_PULL
  );
};

/** Moves every loose icon by one step. True once none of them needs another. */
const step = (bodies: readonly Body[], walls: Walls, calm: boolean) => {
  const damping = calm ? CRITICAL_DAMPING : DAMPING;
  const pushed = calm ? [] : pushes(bodies);
  let still = true;
  for (const [i, body] of bodies.entries()) {
    if (!body.held) {
      const settled = move(body, pushed[i] ?? { x: 0, y: 0 }, walls, damping);
      still &&= settled;
    }
  }
  return still;
};

/**
 * Advances the scene by one frame. `calm` (reduced motion) brings a dropped
 * icon home without a bounce and leaves its neighbors alone. True when it can
 * sleep; with nothing in the hand, everything is then exactly home.
 */
export const advance = (
  bodies: readonly Body[],
  walls: Walls,
  seconds: number,
  calm: boolean,
) => {
  const steps = Math.max(1, Math.ceil(Math.min(seconds, LONGEST_FRAME) / STEP));
  let still = false;
  for (let i = 0; i < steps; i++) still = step(bodies, walls, calm);

  if (still && !bodies.some((body) => body.held)) {
    for (const body of bodies) {
      body.x = 0;
      body.y = 0;
      body.vx = 0;
      body.vy = 0;
    }
  }
  return still;
};
