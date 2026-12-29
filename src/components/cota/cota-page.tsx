import { cn } from "@/utils/cn";

import { Footer } from "../portfolio/shell/footer";
import { COTA, UPDATED, type DocName } from "./copy";

import styles from "./cota.module.css";

const ORDER = ["home", "privacy", "terms"] as const;

/** The public pages of COTA, unlisted: what it is, privacy, terms. */
export const CotaPage = ({
  locale,
  doc,
}: {
  locale: keyof typeof COTA;
  doc: DocName;
}) => {
  const { nav, updated, policy, docs } = COTA[locale];
  const { title, intro, sections } = docs[doc];
  const day = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  });

  return (
    <>
      <header className={styles.bar}>
        <nav className="wrap" aria-label="COTA">
          {ORDER.map((name) => (
            <a
              key={name}
              href={`/${locale}/cota${name === "home" ? "" : `/${name}`}`}
              aria-current={name === doc ? "page" : undefined}
            >
              {nav[name]}
            </a>
          ))}
        </nav>
      </header>
      <main id="main" className={cn("wrap", styles.page)}>
        <h1 className="t-h2">{title}</h1>
        <p className="t-lede">{intro}</p>
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="t-title">{section.title}</h2>
            {section.body.map((text) => (
              <p key={text} className="t-body">
                {text}
              </p>
            ))}
          </section>
        ))}
        {doc === "privacy" && (
          <p>
            <a href={policy.url}>{policy.label}</a>
          </p>
        )}
        {doc !== "home" && (
          <p className="t-meta">
            {updated}{" "}
            <time dateTime={UPDATED}>{day.format(new Date(UPDATED))}</time>
          </p>
        )}
      </main>
      <Footer />
    </>
  );
};
