"use client";

import type { Scrub } from "./motion";

import { useEffect, useRef } from "react";

/**
 * Where each moment runs on the page: the point on the element that meets the
 * point on the screen, 0 at the top and 1 at the bottom. `lag` is how long, in
 * ms, the scrub takes to catch up with the scroll.
 */
const RANGES: Record<
  Scrub,
  { start: [number, number]; end: [number, number]; lag: number }
> = {
  ink: { start: [0, 0.85], end: [0.5, 0.45], lag: 600 },
  depth: { start: [0, 1], end: [1, 0], lag: 300 },
};

/** Exponential ease out, bent to land exactly on 1. */
const easeOut = (p: number) => 1 - 2 ** (-10 * p) * (1 - p) - (1 - p) ** 6 * p;

/**
 * Writes `--scrub` on every `[data-scrub]` until the returned function runs.
 * Each time the scroll moves an element's goal, its value eases there from
 * wherever it is. Frames are asked for only while a value is on its way: a
 * scroll elsewhere on the page costs one, and a page at rest costs none.
 */
const start = (viewport: HTMLElement) => {
  const moments = Array.from(
    document.querySelectorAll<HTMLElement>("[data-scrub]"),
    (el) => ({
      el,
      range: RANGES[el.dataset.scrub as Scrub],
      top: 0,
      length: 1,
      from: 0,
      goal: 0,
      value: 0,
      age: Infinity,
    }),
  );
  type Moment = (typeof moments)[number];
  let y = scrollY;
  let frame = 0;
  let last = -Infinity;
  let step = 1000 / 60;

  // Page positions, so a frame reads no layout. What is still waiting for its
  // reveal is measured there, 16px low, until the next resize.
  const measure = () => {
    const screen = viewport.offsetHeight;
    y = scrollY;
    const at = ({ top, height }: DOMRect, [point, line]: [number, number]) =>
      y + top + point * height - line * screen;
    for (const moment of moments) {
      const box = moment.el.getBoundingClientRect();
      moment.top = at(box, moment.range.start);
      moment.length = at(box, moment.range.end) - moment.top;
    }
  };
  const goal = ({ top, length }: Moment) =>
    Math.min(Math.max((y - top) / length, 0), 1);
  const write = (moment: Moment, value: number) => {
    moment.value = value;
    moment.el.style.setProperty("--scrub", `${value}`);
  };

  const tick = (now: number) => {
    // From rest, or back from a stall, a frame counts as long as the one before,
    // up to a slow phone's 15 fps. A longer one would use up the whole ease.
    step = now - last < 500 ? now - last : Math.min(step, 1000 / 15);
    let moving = false;
    frame = 0;
    for (const moment of moments) {
      const { lag } = moment.range;
      const next = goal(moment);
      if (next !== moment.goal) {
        moment.from = moment.value;
        moment.goal = next;
        moment.age = 0;
      }
      if (moment.age < lag) {
        const age = Math.min(moment.age + step, lag);
        const { from } = moment;
        moment.age = age;
        write(moment, from + (next - from) * easeOut(age / lag));
        moving ||= age < lag;
      }
    }
    last = moving ? now : -Infinity;
    if (moving) wake();
  };
  const wake = () => {
    frame ||= requestAnimationFrame(tick);
  };

  measure();
  for (const moment of moments) {
    moment.goal = goal(moment);
    write(moment, moment.goal);
  }
  // Read here, where styles are clean. In a frame it would force a recalc.
  const scrolled = () => {
    y = scrollY;
    wake();
  };
  addEventListener("scroll", scrolled, { passive: true });
  // The page (fonts, a wider window, a tour's step opening) or the screen.
  const resize = new ResizeObserver(() => {
    measure();
    wake();
  });
  resize.observe(document.body);
  resize.observe(viewport);

  return () => {
    removeEventListener("scroll", scrolled);
    resize.disconnect();
    cancelAnimationFrame(frame);
    for (const { el } of moments) el.style.removeProperty("--scrub");
  };
};

/**
 * Starts after load, on the first scroll, so a visitor who never scrolls never
 * pays for it. Under reduced motion it never runs, and it follows a change of
 * that setting. The element it renders is a screen tall and unseen: 100vh
 * holds still while a phone's address bar comes and goes, `innerHeight` doesn't.
 */
export const ScrollMoments = () => {
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    const sync = () => {
      stop?.();
      stop =
        still.matches || !viewport.current
          ? undefined
          : start(viewport.current);
    };
    const begin = () => {
      sync();
      still.addEventListener("change", sync);
    };
    const arm = () =>
      addEventListener("scroll", begin, { once: true, passive: true });
    if (document.readyState === "complete") arm();
    else addEventListener("load", arm, { once: true });
    return () => {
      removeEventListener("load", arm);
      removeEventListener("scroll", begin);
      still.removeEventListener("change", sync);
      stop?.();
    };
  }, []);
  return (
    <div
      ref={viewport}
      style={{
        position: "absolute",
        top: 0,
        height: "100vh",
        visibility: "hidden",
      }}
    />
  );
};
