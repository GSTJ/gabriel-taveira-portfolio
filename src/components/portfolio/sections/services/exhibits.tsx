import type { CSSProperties } from "react";

import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/utils/cn";

import { Medal, Rating } from "../../ui/badges";
import { ArrowUpRight } from "../../ui/icons";
import { Quote } from "../../ui/interlude";
import { getFigures } from "../work/figures";
import { COVERAGE, DID_RECEIPTS, MOZEIC_PARTS, type Service } from "./data";

import styles from "./services.module.css";

const draw = { "data-draw": "", suppressHydrationWarning: true } as const;

/** Leadership: someone who reported to him, in their own words. */
const LeadershipProof = () => (
  <figure className={styles.quote}>
    <Quote id="brandon" />
  </figure>
);

/** D-ID: what the App Store and Product Hunt say about the app. */
const ZeroProof = async () => {
  const t = await getTranslations("services.items.zero.receipts");
  const { params, stars } = await getFigures(await getLocale());

  return (
    <ul className={styles.receipts}>
      {DID_RECEIPTS.map(({ id, href }) => (
        <li key={id}>
          <a href={href} rel="noopener">
            <span className={styles.award}>
              {id === "rating" ? (
                <Rating value={stars} className={styles.stars} />
              ) : (
                <Medal award="kitty" />
              )}
            </span>
            <strong className={cn("num t-title", styles.receipt)}>
              {t(`${id}.title`, params)}
              <ArrowUpRight />
            </strong>
            <span className="t-small">{t(`${id}.text`, params)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
};

/** Alfred: the old app keeps running while the new one takes over. */
const MigrationsProof = async () => {
  const t = await getTranslations("services.items.migrations.run");

  return (
    <div className={styles.run} {...draw}>
      <p className={cn(styles.bar, styles.before)}>{t("old")}</p>
      <p className={styles.both}>{t("both")}</p>
      <p className={cn(styles.bar, styles.after)}>{t("new")}</p>
    </div>
  );
};

/** Groundswell: test coverage before and after, on one 0 to 100% scale. */
const AuditProof = async () => {
  const t = await getTranslations("services.items.audit.coverage");

  return (
    <dl className={styles.coverage} {...draw}>
      {(["before", "after"] as const).map((when) => (
        <div key={when}>
          <dt>{t(when)}</dt>
          <dd
            className={cn("num", styles.bar, styles[when])}
            style={{ "--to": `${COVERAGE[when]}%` } as CSSProperties}
          >
            {COVERAGE[when]}%{when === "after" ? "+" : null}
          </dd>
        </div>
      ))}
    </dl>
  );
};

/** Mozeic: the app's and the web's components, both standing on one package of tokens. */
const SystemsProof = async () => {
  const t = await getTranslations("services.items.systems.parts");

  return (
    <ul className={styles.parts} {...draw}>
      {(["app", "web", "tokens"] as const).map((part) => (
        <li key={part} className={styles[part]}>
          <a
            href={`https://www.npmjs.com/package/${MOZEIC_PARTS[part]}`}
            rel="noopener"
          >
            {t(part)}
            <span className="t-mono">
              {MOZEIC_PARTS[part].replace("@zedelivery/", "")}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
};

export const EXHIBITS = {
  leadership: LeadershipProof,
  zero: ZeroProof,
  migrations: MigrationsProof,
  audit: AuditProof,
  systems: SystemsProof,
} as const satisfies Record<Service["id"], unknown>;
