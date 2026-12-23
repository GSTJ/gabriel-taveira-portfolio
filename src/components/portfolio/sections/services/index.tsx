import { Fragment, type ReactNode } from "react";

import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/utils/cn";

import { reveal, timingStyle } from "../../ui/motion";
import { WORK, workDates } from "../work/data";
import { getFigures } from "../work/figures";
import { ENGAGEMENT_STEPS, SERVICES } from "./data";
import { ServicePicker } from "./service-picker";

import styles from "./services.module.css";

type Service = (typeof SERVICES)[number];

const icons: Record<Service["id"], ReactNode> = {
  leadership: (
    <>
      <circle cx="9" cy="7" r="3.2" />
      <path d="M2 20v-2c0-3 3-5 7-5s7 2 7 5v2M15 4a3.3 3.3 0 0 1 0 6.5M18 14c2.6.8 4 2 4 5v1" />
    </>
  ),
  migrations: <path d="M4 7h16m-5-5 5 5-5 5m5 5H4m5-5-5 5 5 5" />,
  audit: (
    <>
      <circle cx="10" cy="10" r="7" />
      <path d="m15 15 6 6M7 10h6m-3-3v6" />
    </>
  ),
  systems: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.7" />
      <rect x="14" y="3" width="7" height="7" rx="1.7" />
      <rect x="3" y="14" width="7" height="7" rx="1.7" />
      <rect x="14" y="14" width="7" height="7" rx="1.7" />
    </>
  ),
};

/** Native radios keep the picker keyboard operable before hydration. */
export const ServicesSection = async () => {
  const t = await getTranslations("services");
  const tWork = await getTranslations("work");
  const { params } = await getFigures(await getLocale());

  const proof = (service: Service) => {
    if (service.id === "leadership") {
      return (
        <ul className={cn(styles.proof, styles.metrics)}>
          {(["teams", "people"] as const).map((key) => (
            <li key={key}>
              <strong className={cn("num", styles.figure)}>
                {t(`items.leadership.${key}.figure`)}
              </strong>{" "}
              {t(`items.leadership.${key}.text`)}
            </li>
          ))}
        </ul>
      );
    }

    const job = WORK.find((item) => item.id === service.work);
    if (!job) throw new Error(`Unknown work row: ${service.work}`);
    return (
      <div className={styles.proof}>
        <strong className={cn("num", styles.figure)}>
          {t(`items.${service.id}.figure`, params)}
        </strong>
        <div>
          <p>{t(`items.${service.id}.text`)}</p>
          <a href={`#work-${job.id}`} className={cn("t-meta", styles.cite)}>
            {job.orgs[0]}{" "}
            <span className="num">{workDates(job, tWork("present"))}</span>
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
          </a>
        </div>
      </div>
    );
  };

  return (
    <section
      id="services"
      className="section wrap"
      aria-labelledby="services-title"
    >
      <div className="section-head" {...reveal()}>
        <h2 id="services-title" className="t-h2">
          {t("title")}
        </h2>
      </div>
      <ServicePicker>
        {SERVICES.map((service) => (
          <Fragment key={service.id}>
            <label className={styles.option}>
              <input
                type="radio"
                name="service"
                value={service.id}
                defaultChecked={service.id === "leadership"}
                aria-controls={`service-${service.id}`}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {icons[service.id]}
              </svg>
              {t(`items.${service.id}.need`)}
            </label>
            <div id={`service-${service.id}`} className={styles.panel}>
              <div>
                <h3 className={styles.title}>
                  {t(`items.${service.id}.title`)}
                </h3>
                <p className={cn("t-body", styles.body)}>
                  {t(`items.${service.id}.body`)}
                </p>
              </div>
              {proof(service)}
            </div>
          </Fragment>
        ))}
      </ServicePicker>
      <details className={styles.flow}>
        <summary>{t("engagement.title")}</summary>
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
