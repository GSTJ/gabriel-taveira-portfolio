import type { ReactNode } from "react";

import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/utils/cn";

import { ArrowUpRight } from "../../ui/icons";
import { reveal, timingStyle } from "../../ui/motion";
import { WORK, workDates } from "../work/data";
import { getFigures } from "../work/figures";
import { ENGAGEMENT_STEPS, type Service, SERVICES } from "./data";
import { EXHIBITS } from "./exhibits";

import styles from "./services.module.css";

/** A result in two sentences gives each its own line where both fit. */
const resultTags = {
  line: (chunks: ReactNode) => <span className={styles.line}>{chunks}</span>,
};

const ArrowDown = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" />
  </svg>
);

/** The job a result comes from, linked to its row in Work. */
const Source = async ({ id }: { id: NonNullable<ServiceWork> }) => {
  const t = await getTranslations("work");
  const job = WORK.find((item) => item.id === id);
  if (!job) throw new Error(`Unknown work row: ${id}`);

  return (
    <a href={`#work-${job.id}`} className={cn("t-meta", styles.source)}>
      <span className="num">
        {job.orgs[0]} {workDates(job, t("present"))}
      </span>
      <ArrowDown />
    </a>
  );
};

type ServiceWork = Extract<Service, { work: unknown }>["work"];

/**
 * One problem: what the visitor would say and what he does about it on the
 * left, what happened the last time on the right, with its evidence.
 */
const Chapter = async ({ service }: { service: Service }) => {
  const t = await getTranslations("services");
  const { params } = await getFigures(await getLocale());
  const { id } = service;
  const Exhibit = EXHIBITS[id];

  return (
    <article
      id={`service-${id}`}
      className={styles.chapter}
      aria-labelledby={`service-${id}-need`}
    >
      <div className={styles.offer} {...reveal()}>
        <h3 id={`service-${id}-need`} className={styles.need}>
          {t(`items.${id}.need`)}
        </h3>
        <p className="t-body">
          <strong className={styles.name}>{t(`items.${id}.title`)}.</strong>{" "}
          {t(`items.${id}.body`)}
        </p>
      </div>
      <div className={styles.case}>
        <div className={styles.stage} {...reveal(1)}>
          <div>
            <p className={styles.result}>
              {t.rich(`items.${id}.result`, { ...params, ...resultTags })}
            </p>
            {"work" in service ? (
              <div className={styles.story}>
                <p className="t-body">
                  {t(`items.${service.id}.story`, params)}
                </p>
                <Source id={service.work} />
              </div>
            ) : null}
          </div>
          <Exhibit />
        </div>
        <ul className={styles.also} {...reveal()}>
          {service.also.map((row) => (
            <li key={row.id}>
              <a href={row.href}>
                <span className={styles.who}>
                  {t(`items.${id}.also.${row.id}.who`)}
                </span>
                <span>{t(`items.${id}.also.${row.id}.text`)}</span>
                {row.href.startsWith("#") ? <ArrowDown /> : <ArrowUpRight />}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
};

export const ServicesSection = async () => {
  const t = await getTranslations("services");

  return (
    <section
      id="services"
      className="section wrap"
      aria-labelledby="services-title"
    >
      <div className={styles.head} {...reveal()}>
        <h2 id="services-title" className={cn("t-h2", styles.title)}>
          {t("title")}
        </h2>
        <p className="t-lede">{t("sub")}</p>
        <nav aria-label={t("jump")}>
          <ul className={styles.jump}>
            {SERVICES.map(({ id }) => (
              <li key={id}>
                <a className="btn btn-ghost btn-small" href={`#service-${id}`}>
                  {t(`items.${id}.need`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      {SERVICES.map((service) => (
        <Chapter key={service.id} service={service} />
      ))}
      <details className={styles.flow}>
        <summary className="t-title">
          {t("engagement.title")}
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 10h14" />
            <path d="M10 3v14" />
          </svg>
        </summary>
        <ol className={styles.steps} data-draw="" suppressHydrationWarning>
          {ENGAGEMENT_STEPS.map((step, index) => (
            <li key={step} style={timingStyle({ index })}>
              <strong className="t-title">
                {t(`engagement.steps.${step}.title`)}
              </strong>
              <p className="t-body">{t(`engagement.steps.${step}.body`)}</p>
              <p className={styles.out}>
                <span className="t-meta">{t("engagement.out")}</span>
                <span className="t-small">
                  {t(`engagement.steps.${step}.out`)}
                </span>
              </p>
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
};
