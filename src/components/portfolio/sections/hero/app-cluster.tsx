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
 * The list around the hero's icons. The icons are server-rendered links; this
 * only hands the list to throwable.ts once it is on the page.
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
    return makeThrowable(list.current);
  }, []);

  return (
    <ul ref={list} className={className} aria-label={label} {...enter(360)}>
      {children}
    </ul>
  );
};
