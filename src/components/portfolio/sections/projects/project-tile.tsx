"use client";

import type { ReactNode } from "react";

import { cn } from "@/utils/cn";

import { reveal } from "../../ui/motion";

import styles from "./projects.module.css";

/** Keep the opened project in view when a taller sibling above it closes. */
const showProject = (tile: HTMLDetailsElement) => {
  if (!tile.open) return;
  const summary = tile.querySelector("summary");
  if (!summary) return;
  const { top, bottom } = summary.getBoundingClientRect();
  if (top < 0 || bottom > window.innerHeight - 160) {
    summary.scrollIntoView({ block: "start" });
  }
};

/** One open panel per row. The full article stays in the server HTML. */
export const ProjectTile = ({
  id,
  group,
  index,
  title,
  fact,
  children: [art, article],
}: {
  id: string;
  group: "apps" | "libraries";
  index: number;
  title: string;
  fact: string;
  children: [art: ReactNode, article: ReactNode];
}) => (
  <details
    id={id}
    name={group}
    className={cn(styles.tile, styles[group])}
    onToggle={(event) => showProject(event.currentTarget)}
    {...reveal(index)}
  >
    <summary className={styles.cover}>
      <span className={styles.art}>{art}</span>
      <span className={styles.caption}>
        <span className={styles.projectTitle}>
          <span className={styles.mark}>{title}</span>
          <svg className={styles.plus} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 10h14" />
            <path d="M10 3v14" />
          </svg>
        </span>
        <span className={styles.fact}>{fact}</span>
      </span>
    </summary>
    <div className={styles.panel}>{article}</div>
  </details>
);
