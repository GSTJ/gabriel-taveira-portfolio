import type { CSSProperties, ReactNode } from "react";

import Image from "next/image";

import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/utils/cn";
import { imageUrl } from "@/utils/image";

import { Medal } from "../../ui/badges";
import { reveal } from "../../ui/motion";
import { getCatalog } from "./catalog";
import { CurvinhaCard } from "./curvinha-card";
import {
  CATALOG_MODELS,
  CURVINHA_ENGINE,
  CURVINHA_SHOTS,
  CURVINHA_STACK,
  CURVINHA_STEPS,
  PEGADA_FACTS,
  PEGADA_SHIPPED,
  PEGADA_SHOTS,
  PEGADA_STEPS,
  PEGADA_STORES,
  PEGAVA_HREF,
  PROJECTS,
  TOPHAT_HREF,
} from "./data";
import { getGitHub } from "./github";
import { ModalDemo } from "./modal-demo";
import { getNpmLedger } from "./npm";
import { PegadaCard } from "./pegada-card";
import { ProjectTile } from "./project-tile";
import { SafeJsxDemo } from "./safe-jsx-demo";
import { Star } from "./star";

import styles from "./projects.module.css";

const THEMES = { light: "only-light", dark: "only-dark" } as const;

const href = (id: (typeof PROJECTS)[number]["id"]) =>
  PROJECTS.find((p) => p.id === id)?.href ?? "";

/** A `t.rich` tag that renders its chunk as a link. */
const linkTo = (url: string) => (chunks: ReactNode) => (
  <a href={url}>{chunks}</a>
);

/** A `t.rich` tag for a fact's lead words. */
const bold = (chunks: ReactNode) => <strong>{chunks}</strong>;

/** Product Hunt's #2 of the day, with its silver medal glued to the words. */
const second = (chunks: ReactNode) => (
  <strong className={styles.nowrap}>
    {chunks}
    <Medal award="second" />
  </strong>
);

/** A `t.rich` tag for a name that must not break at its hyphen. */
const nowrap = (chunks: ReactNode) => (
  <span className={styles.nowrap}>{chunks}</span>
);

/**
 * Things he made, as a bento where each card proves its claim its own way:
 * Curvinha's whole screens, magic-modal running for real in a sandbox,
 * safe-jsx's stray 0, Pegada with Lua and its real deck, and npm numbers
 * with their date and source. The security fixes live on /security.
 */
export const ProjectsSection = async () => {
  const t = await getTranslations("projects");
  const locale = await getLocale();
  const [npm, github, catalog] = await Promise.all([
    getNpmLedger(),
    getGitHub(),
    getCatalog(),
  ]);

  const fmt = new Intl.NumberFormat(locale);
  const day = (iso: string) =>
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${iso}T00:00:00Z`));
  const month = (iso: string) =>
    new Intl.DateTimeFormat(locale, {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${iso}T00:00:00Z`));
  const stars = (count: number) => t("stars", { count: fmt.format(count) });

  const lang = locale.startsWith("pt") ? "pt" : "en";
  const downloads = fmt.format(Math.floor(npm.total / 1000));
  const maxDownloads = Math.max(...npm.rows.map((r) => r.total));

  return (
    <section
      id="projects"
      className="section wrap"
      aria-labelledby="projects-title"
    >
      <div className="section-head" {...reveal()}>
        <h2 id="projects-title" className="t-h2">
          {t("title")}
        </h2>
        <p>{t("sub")}</p>
      </div>

      <div className={styles.bento}>
        <ProjectTile
          id="project-curvinha"
          group="apps"
          index={0}
          title={t("items.curvinha.title")}
          fact={t("items.curvinha.engine.items.models.title", {
            models: fmt.format(CATALOG_MODELS),
          })}
        >
          <span className={styles.room}>
            {(["light", "dark"] as const).map((theme) => (
              <Image
                key={theme}
                className={THEMES[theme]}
                src={imageUrl(`projects/curvinha/room-${theme}-${lang}`)}
                width={600}
                height={1304}
                sizes="230px"
                alt=""
              />
            ))}
          </span>
          <CurvinhaCard
            href={href("curvinha")}
            lang={lang}
            shots={
              Object.fromEntries(
                CURVINHA_SHOTS.map((shot) => [
                  shot,
                  {
                    light: imageUrl(`projects/curvinha/${shot}-light-${lang}`),
                    dark: imageUrl(`projects/curvinha/${shot}-dark-${lang}`),
                  },
                ]),
              ) as Parameters<typeof CurvinhaCard>[0]["shots"]
            }
            copy={{
              title: t("items.curvinha.title"),
              role: t("items.curvinha.role"),
              stackLabel: t("items.curvinha.stackLabel"),
              stack: Object.fromEntries(
                CURVINHA_STACK.map((item) => [
                  item.id,
                  t(`items.curvinha.stack.${item.id}`),
                ]),
              ) as Parameters<typeof CurvinhaCard>[0]["copy"]["stack"],
              body: t("items.curvinha.body"),
              cta: t("items.curvinha.cta"),
              mcp: t("items.curvinha.mcp"),
              caption: t("items.curvinha.caption"),
              stepsLabel: t("items.curvinha.stepsLabel"),
              steps: Object.fromEntries(
                CURVINHA_STEPS.map((step) => [
                  step,
                  {
                    title: t(`items.curvinha.steps.${step}.title`),
                    body: t(`items.curvinha.steps.${step}.body`),
                    alt: t(`items.curvinha.steps.${step}.alt`),
                  },
                ]),
              ) as Parameters<typeof CurvinhaCard>[0]["copy"]["steps"],
              roomAlt: t("items.curvinha.roomAlt"),
              fitAlt: t("items.curvinha.fitAlt"),
              fitNote: t("items.curvinha.fitNote"),
              engine: {
                title: t("items.curvinha.engine.title"),
                items: Object.fromEntries(
                  CURVINHA_ENGINE.map((part) => [
                    part,
                    {
                      title: t(`items.curvinha.engine.items.${part}.title`, {
                        products: fmt.format(catalog.products),
                        models: fmt.format(CATALOG_MODELS),
                      }),
                      detail: t(`items.curvinha.engine.items.${part}.detail`, {
                        stores: catalog.stores,
                      }),
                    },
                  ]),
                ) as Parameters<
                  typeof CurvinhaCard
                >[0]["copy"]["engine"]["items"],
                source: t("items.curvinha.engine.source", {
                  date: day(catalog.read),
                }),
              },
            }}
          />
        </ProjectTile>

        <ProjectTile
          id="project-pegada"
          group="apps"
          index={1}
          title={t("items.pegada.title")}
          fact={t("items.pegada.preview")}
        >
          <>
            <Image
              className={styles.dog}
              src={imageUrl("projects/pegada/lua")}
              width={720}
              height={1028}
              sizes="210px"
              alt=""
            />
            <Image
              className={styles.deck}
              src={imageUrl("projects/pegada/deck")}
              width={450}
              height={980}
              sizes="165px"
              alt=""
            />
          </>
          <PegadaCard
            shots={
              Object.fromEntries(
                PEGADA_SHOTS.map((shot) => [
                  shot,
                  imageUrl(`projects/pegada/${shot}`),
                ]),
              ) as Parameters<typeof PegadaCard>[0]["shots"]
            }
            copy={{
              title: t("items.pegada.title"),
              role: t("items.pegada.role"),
              body: t("items.pegada.body"),
              stepsLabel: t("items.pegada.stepsLabel"),
              hint: t("items.pegada.hint"),
              steps: Object.fromEntries(
                PEGADA_STEPS.map((step) => [
                  step,
                  {
                    title: t(`items.pegada.steps.${step}.title`),
                    body: t(`items.pegada.steps.${step}.body`),
                    alt: t(`items.pegada.steps.${step}.alt`),
                  },
                ]),
              ) as Parameters<typeof PegadaCard>[0]["copy"]["steps"],
              luaAlt: t("items.pegada.luaAlt"),
              caption: t("items.pegada.caption"),
              shipped: {
                title: t("items.pegada.shipped.title"),
                items: Object.fromEntries(
                  PEGADA_SHIPPED.map((pr) => [
                    pr.id,
                    {
                      title: t(`items.pegada.shipped.items.${pr.id}.title`),
                      detail: t(`items.pegada.shipped.items.${pr.id}.detail`),
                      date: month(pr.date),
                    },
                  ]),
                ) as Parameters<
                  typeof PegadaCard
                >[0]["copy"]["shipped"]["items"],
              },
              readOn: t("items.pegada.readOn", { date: day(github.read) }),
            }}
            links={{
              appStore: PEGADA_STORES.appStore,
              googlePlay: PEGADA_STORES.googlePlay,
              github: href("pegada"),
            }}
            facts={{
              commits: t.rich("items.pegada.facts.commits", {
                // Floored to the hundred, so "1,500+" stays true.
                count: fmt.format(
                  Math.floor(
                    (github.commits + PEGADA_FACTS.commitsBefore) / 100,
                  ) * 100,
                ),
                public: fmt.format(github.commits),
                before: fmt.format(PEGADA_FACTS.commitsBefore),
                b: bold,
                oss: linkTo(PEGADA_FACTS.openSourceHref),
                post: linkTo(PEGADA_FACTS.openSourcePostHref),
              }),
              productHunt: t.rich("items.pegada.facts.productHunt", {
                rank: PEGADA_FACTS.productHunt.rank,
                date: day(PEGADA_FACTS.productHunt.date),
                b: second,
                ph: linkTo(PEGADA_FACTS.productHunt.href),
              }),
              github: t.rich("items.pegada.facts.github", {
                stars: fmt.format(github.stars.pegada + github.stars.pegava),
                forks: fmt.format(github.forks.pegada + github.forks.pegava),
                b: bold,
                pegava: linkTo(PEGAVA_HREF),
              }),
            }}
          />
        </ProjectTile>

        <ProjectTile
          id="project-npm"
          group="libraries"
          index={0}
          title={t("npm.label")}
          fact={stars(npm.stars)}
        >
          <span className={styles.total}>
            {t("npm.count", { count: downloads })}
          </span>
          <article className={styles.card} aria-labelledby="npm-title">
            <div className={styles.npmHead}>
              <h3 id="npm-title" className={cn("t-title", styles.npmTitle)}>
                <span className={styles.npmBig}>
                  {t("npm.count", { count: downloads })}
                </span>{" "}
                {t("npm.label")}
              </h3>
              <p className="t-small">
                {t("npm.stars", { count: fmt.format(npm.stars) })}
              </p>
            </div>
            <ol className={styles.dl}>
              {npm.rows.map((row, i) => (
                <li
                  key={row.id}
                  className={styles.dlRow}
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className={styles.dlName}>
                    <a
                      className="t-mono"
                      href={`https://www.npmjs.com/package/${row.names[0]}`}
                    >
                      {row.names[0]}
                    </a>
                    <span className="t-meta">{t(`npm.rows.${row.id}`)}</span>
                    {row.stars > 0 ? (
                      <span
                        className={cn("t-meta", styles.dlStars)}
                        aria-label={stars(row.stars)}
                      >
                        <Star />
                        <span className="num">{fmt.format(row.stars)}</span>
                      </span>
                    ) : null}
                  </span>
                  <span className={cn("num", styles.dlValue)}>
                    {fmt.format(row.total)}
                  </span>
                  <span className={styles.bar} aria-hidden="true">
                    <i
                      style={
                        {
                          "--w": row.total / maxDownloads,
                        } as CSSProperties
                      }
                    />
                  </span>
                </li>
              ))}
            </ol>
            <p className="t-small">
              {t.rich("npm.upstream", { tophat: linkTo(TOPHAT_HREF) })}
            </p>
            <p className={cn("t-meta", styles.end)}>
              {t.rich("npm.source", {
                total: fmt.format(npm.total),
                start: day(npm.since),
                end: day(npm.end),
                npm: linkTo(
                  `https://npm-stat.com/charts.html?package=${npm.rows
                    .flatMap((r) => r.names)
                    .join("&package=")}&from=${npm.since}&until=${npm.end}`,
                ),
              })}{" "}
              {t("starsSource", { date: day(github.read) })}
            </p>
          </article>
        </ProjectTile>

        <ProjectTile
          id="project-magic-modal"
          group="libraries"
          index={1}
          title={t("items.magicModal.title")}
          fact={t("items.magicModal.preview")}
        >
          <span className={styles.dialog} aria-hidden="true">
            <code>await</code>
            <span>{t("items.magicModal.modal.yes")}</span>
            <span>{t("items.magicModal.modal.no")}</span>
          </span>
          <article
            className={cn(styles.card, styles.library)}
            aria-labelledby="mm-title"
          >
            <div className={styles.cardTop}>
              <h3 id="mm-title" className="t-title">
                {t("items.magicModal.title")}
              </h3>
              <a
                className={styles.stars}
                href={href("magicModal")}
                aria-label={`${t("items.magicModal.title")}, ${stars(github.stars.magicModal)}`}
              >
                <Star />
                <span className="num">
                  {fmt.format(github.stars.magicModal)}
                </span>
              </a>
            </div>
            <p className="t-small">{t("items.magicModal.body")}</p>
            <ModalDemo
              file="example.tsx"
              copy={{
                label: t("items.magicModal.label"),
                run: t("items.magicModal.run"),
                idle: t("items.magicModal.idle"),
                loading: t("items.magicModal.loading"),
                pending: t("items.magicModal.pending"),
                resolved: t("items.magicModal.resolved"),
                failed: t("items.magicModal.failed"),
                hint: t("items.magicModal.hint"),
                console: t("items.magicModal.console"),
                modal: {
                  label: t("items.magicModal.modal.label"),
                  title: t.rich("items.magicModal.modal.title", {
                    name: nowrap,
                  }),
                  body: t("items.magicModal.modal.body"),
                  yes: t("items.magicModal.modal.yes"),
                  no: t("items.magicModal.modal.no"),
                  close: t("items.magicModal.modal.close"),
                  returns: t("items.magicModal.modal.returns"),
                  dismiss: t("items.magicModal.modal.dismiss"),
                },
              }}
            >
              <pre className={styles.sbCode} aria-label={t("codeLabel")}>
                <code>
                  <span className={styles.k}>const</span>
                  {" answer = "}
                  <span className={styles.k}>await</span>
                  {" magicModal.show(\n  HelloModal,\n);\n"}
                  <span className={styles.c}>
                    {t("items.magicModal.comment")}
                  </span>
                  {"\nconsole.log(answer);"}
                </code>
              </pre>
            </ModalDemo>
          </article>
        </ProjectTile>

        <ProjectTile
          id="project-safe-jsx"
          group="libraries"
          index={2}
          title={t("items.safeJsx.title")}
          fact={t("items.safeJsx.short")}
        >
          <span className={styles.snippet} aria-hidden="true">
            <code>
              <span className={styles.squiggle}>count</span>
              {" && <Badge />"}
            </code>
            <span>
              {t("items.safeJsx.inbox")} <span className={styles.zero}>0</span>
            </span>
          </span>
          <article
            className={cn(styles.card, styles.library)}
            aria-labelledby="sj-title"
          >
            <div className={styles.cardTop}>
              <h3 id="sj-title" className="t-title">
                {t("items.safeJsx.title")}
              </h3>
              <a
                className={styles.stars}
                href={href("safeJsx")}
                aria-label={`${t("items.safeJsx.title")}, ${stars(github.stars.safeJsx)}`}
              >
                <Star />
                <span className="num">{fmt.format(github.stars.safeJsx)}</span>
              </a>
            </div>
            <p className="t-small">{t("items.safeJsx.body")}</p>
            <SafeJsxDemo
              copy={{
                codeLabel: t("codeLabel"),
                countLabel: t("items.safeJsx.countLabel"),
                fix: t("items.safeJsx.fix"),
                inbox: t("items.safeJsx.inbox"),
                stray: t("items.safeJsx.stray"),
                strayLabel: t("items.safeJsx.strayLabel"),
                badgeLabel: t("items.safeJsx.badgeLabel"),
                nothing: t("items.safeJsx.nothing"),
                explain: t("items.safeJsx.explain"),
                resolved: t("items.safeJsx.resolved"),
                problems: t("items.safeJsx.problems"),
                problemsOne: t("items.safeJsx.problemsOne"),
                problemsNone: t("items.safeJsx.problemsNone"),
              }}
            />
          </article>
        </ProjectTile>
      </div>
    </section>
  );
};
