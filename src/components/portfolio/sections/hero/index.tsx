import type { ReactNode } from "react";

import Image from "next/image";

import { getTranslations } from "next-intl/server";

import { cn } from "@/utils/cn";
import { imageUrl } from "@/utils/image";

import { ArrowUpRight } from "../../ui/icons";
import { enter } from "../../ui/motion";
import { HERO_APPS, HERO_LINKS } from "./data";

import styles from "./hero.module.css";

/** Rich-text renderers for the body, at module scope so each is one stable function. */
const bodyTags = {
  strong: (chunks: ReactNode) => <strong>{chunks}</strong>,
};

/** Four logos he worked on, the headline, one paragraph and three ways to reach him. */
export const HeroSection = async () => {
  const t = await getTranslations("hero");

  return (
    <section
      id="hero"
      className={cn("wrap", styles.hero)}
      aria-labelledby="hero-title"
    >
      {/* Pre-sized 192px webps, so no optimizer. Low priority: the headline
          stays the LCP and the row is sized before they arrive. */}
      <ul className={styles.apps} aria-label={t("apps.label")}>
        {HERO_APPS.map((app) => (
          <li key={app.id} className={styles.app}>
            <a href={app.href}>
              <Image
                src={imageUrl(`hero/${app.id}`)}
                alt=""
                width={96}
                height={96}
                unoptimized
                loading="eager"
                fetchPriority="low"
              />
              <span className={styles.label}>
                {app.name} · {t(`apps.items.${app.id}`)}
              </span>
            </a>
          </li>
        ))}
      </ul>

      {/* No entrance: the headline is readable on first paint. */}
      <h1 id="hero-title" className={cn("t-display", styles.title)}>
        {t("title")}
      </h1>

      <p className={cn("t-lede", styles.body)} {...enter(200)}>
        {t.rich("body", bodyTags)}
      </p>

      <div className={styles.actions} {...enter(280)}>
        <a className="btn" href="#contact">
          {t("cta.getInTouch")}
        </a>
        <a className={styles.plain} href={HERO_LINKS.pdf}>
          {t("cta.downloadPdf")}
        </a>
        <a
          className={cn("link-arrow", styles.plain)}
          href={HERO_LINKS.linkedin}
        >
          {t("cta.linkedIn")}
          <ArrowUpRight />
        </a>
      </div>
    </section>
  );
};
