import type { ReactNode } from "react";

import { getLocale, getTranslations } from "next-intl/server";

import { enter } from "@/components/portfolio/ui/motion";
import { PenUnderline } from "@/components/portfolio/ui/pen-underline";
import { cn } from "@/utils/cn";

import { BrandFonts } from "../brand-fonts";
import { StoredTheme } from "./stored-theme";

import signed from "./links/links.module.css";
import styles from "./not-found.module.css";

const titleTags = {
  pen: (chunks: ReactNode) => <PenUnderline delay={480}>{chunks}</PenUnderline>,
};

/**
 * A dead link, answered on the page's own paper, with the pages that work.
 * The title is an element, not metadata: Next rebuilds a 404 in the browser
 * and drops the metadata's title there. The `noindex` is Next's own.
 */
const NotFound = async () => {
  const t = await getTranslations("notFound");
  const locale = await getLocale();
  const home = `/${locale}`;
  const links = [
    { id: "home", href: home },
    { id: "projects", href: `${home}#projects` },
    { id: "resume", href: `${home}/resume` },
    { id: "contact", href: `${home}#contact` },
  ] as const;

  return (
    <main id="main" className={cn("wrap", styles.page)}>
      <title>{t("metaTitle")}</title>
      <BrandFonts />
      <StoredTheme />
      <a className={cn(signed.signature, styles.signature)} href={home}>
        <span className="visually-hidden">Gabriel Taveira</span>
      </a>
      <h1 className={cn("t-display", styles.title)}>
        {t.rich("title", titleTags)}
      </h1>
      <p className="t-lede" {...enter(120)}>
        {t("body")}
      </p>
      <nav aria-label={t("linksLabel")} {...enter(200)}>
        <ul className={styles.links}>
          {links.map(({ id, href }) => (
            <li key={id}>
              <a
                className={cn("btn", id !== "home" && "btn-ghost")}
                href={href}
              >
                {t(id)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
};

export default NotFound;
