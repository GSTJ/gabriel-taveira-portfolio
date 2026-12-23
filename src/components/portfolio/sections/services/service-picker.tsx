"use client";

import type { ChangeEvent, ReactNode } from "react";

import { reveal } from "../../ui/motion";

import styles from "./services.module.css";

/** The label comes first on phones. On desktop the answer can start higher. */
const showSelection = (event: ChangeEvent<HTMLFieldSetElement>) => {
  const label = event.target.closest("label");
  const panel = label?.nextElementSibling;
  if (!label || !panel) return;

  const option = label.getBoundingClientRect();
  const answer = panel.getBoundingClientRect();
  const header =
    document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  if (
    Math.min(option.top, answer.top) < header ||
    Math.max(option.bottom, answer.bottom) > window.innerHeight
  ) {
    const first = option.top <= answer.top ? label : panel;
    first.scrollIntoView({ block: "start" });
  }
};

export const ServicePicker = ({ children }: { children: ReactNode }) => (
  <fieldset
    className={styles.offers}
    aria-labelledby="services-title"
    onChange={showSelection}
    {...reveal()}
  >
    {children}
  </fieldset>
);
