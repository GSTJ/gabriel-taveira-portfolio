import type { Metadata } from "next";

import { Suspense } from "react";

import { notFound } from "next/navigation";

import { getTranslations, setRequestLocale } from "next-intl/server";

import { enter } from "@/components/portfolio/ui/motion";
import { cn } from "@/utils/cn";

import { BrandFonts } from "../../brand-fonts";

import signed from "../links/links.module.css";
import styles from "./missing.module.css";

/** Only the two locales exist: `/anything.png` is a plain 404, not a locale. */
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "notFound" });
  return { title: t("metaTitle") };
}

const NotFoundStatus = () => notFound();

/**
 * A dead link, answered on the page's own paper, with the pages that work.
 * `next.config.ts` sends every address no other route owns here.
 *
 * Calling `notFound()` for the whole page makes Next serve an empty document
 * and draw the 404 in the browser. Inside `Suspense` a prerender keeps the
 * HTML around it and still gets the 404 status and Next's `noindex`. The
 * browser never renders what is in a `noscript`, so the throw stays on the
 * server.
 */
const MissingPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("notFound");
  const home = `/${locale}`;
  const links = [
    { id: "home", href: home },
    { id: "projects", href: `${home}#projects` },
    { id: "resume", href: `${home}/resume` },
    { id: "contact", href: `${home}#contact` },
  ] as const;

  return (
    <main id="main" className={cn("wrap", styles.page)}>
      <BrandFonts />
      <a className={cn(signed.signature, styles.signature)} href={home}>
        <span className="visually-hidden">Gabriel Taveira</span>
      </a>
      <h1 className={cn("t-display", styles.title)}>{t("title")}</h1>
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
      <noscript>
        <Suspense>
          <NotFoundStatus />
        </Suspense>
      </noscript>
    </main>
  );
};

export default MissingPage;
