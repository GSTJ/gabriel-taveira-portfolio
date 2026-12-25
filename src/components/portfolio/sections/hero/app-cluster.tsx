"use client";

import type { ReactNode } from "react";

import { useEffect, useRef } from "react";

import { enter } from "../../ui/motion";
import { makeThrowable } from "./throwable";

/**
 * Marks the list once its icons have arrived, so they arrive once. Without it
 * the arrival replays whenever the cluster's media query matches again, and a
 * full-page screenshot, which resizes the window, catches an empty hero.
 */
const settle = async (list: HTMLElement) => {
  await Promise.allSettled(
    [...list.children].flatMap((icon) =>
      icon.getAnimations().map((animation) => animation.finished),
    ),
  );
  list.dataset.landed = "";
};

/**
 * Holds the drift while the cluster is out of sight: seen or not, every frame
 * of it restyles on the main thread. The margin is wider than a label or a
 * shadow reaches, so the icons are moving again before any of it shows.
 * Returns the cleanup.
 */
const pauseOffscreen = (list: HTMLElement) => {
  const io = new IntersectionObserver(
    // A busy page can deliver a leave and a return together: the last one wins.
    (entries) =>
      list.toggleAttribute("data-offscreen", !entries.at(-1)?.isIntersecting),
    { rootMargin: "100px" },
  );
  io.observe(list);
  return () => io.disconnect();
};

/**
 * The list around the hero's icons. The icons are server-rendered links; this
 * only watches the list and hands it to throwable.ts once it is on the page.
 */
export const AppCluster = ({
  className,
  label,
  children,
}: {
  className?: string;
  label: string;
  children: ReactNode;
}) => {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!list.current) return;
    void settle(list.current);
    const stopWatching = pauseOffscreen(list.current);
    const stopThrowing = makeThrowable(list.current);
    return () => {
      stopWatching();
      stopThrowing();
    };
  }, []);

  return (
    <ul ref={list} className={className} aria-label={label} {...enter(360)}>
      {children}
    </ul>
  );
};
