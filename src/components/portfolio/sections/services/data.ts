import type { WorkItem } from "../work/data";

import { PEGADA_SHIPPED, type PegadaShippedId } from "../projects/data";
import { DID_APP, MOZEIC, WORK } from "../work/data";

const work = (id: WorkItem["id"]) => `#work-${id}`;

const pegada = (id: PegadaShippedId) => {
  const item = PEGADA_SHIPPED.find((shipped) => shipped.id === id);
  if (!item) throw new Error(`Unknown Pegada PR: ${id}`);
  return item.href;
};

const proof = (job: WorkItem["id"], id: string) => {
  const item = WORK.find((row) => row.id === job)?.proof?.find(
    (entry) => entry.id === id,
  );
  if (!item) throw new Error(`Unknown proof: ${job}/${id}`);
  return item.href;
};

/**
 * Each way he can help, the job that backs it (`work`) and what else he did
 * along the same line (`also`). Every row links to where it can be checked:
 * the work row, the talk, or the pull request itself.
 *
 * Leadership has no `work`: its two figures belong to his career, not to one
 * job, and they are separate facts. Never split the 56 people into the six
 * teams, and never put an employer's name next to either one.
 */
export const SERVICES = [
  {
    id: "leadership",
    also: [
      { id: "immersion", href: "#notes-talks" },
      { id: "forum", href: work("xteam") },
    ],
  },
  {
    id: "zero",
    work: "ateam",
    also: [
      { id: "press", href: proof("ateam", "downloads") },
      { id: "ux", href: work("ateam") },
    ],
  },
  {
    id: "migrations",
    work: "alfred",
    also: [
      { id: "coinbase", href: work("coinbase") },
      { id: "expo", href: pegada("upgrade") },
    ],
  },
  {
    id: "audit",
    work: "xteam",
    also: [
      { id: "coinbase", href: work("coinbase") },
      { id: "discover", href: work("xteam") },
      { id: "startup", href: pegada("perf") },
    ],
  },
  {
    id: "systems",
    work: "ze",
    also: [
      { id: "kustomer", href: work("meta") },
      { id: "styles", href: pegada("codemod") },
    ],
  },
] as const satisfies readonly {
  id: string;
  work?: WorkItem["id"];
  also: readonly { id: string; href: string }[];
}[];

export type Service = (typeof SERVICES)[number];

/** What the store and Product Hunt say about D-ID's app. */
export const DID_RECEIPTS = [
  { id: "rating", href: DID_APP.href },
  { id: "kitty", href: proof("ateam", "kitty") },
] as const;

/** Coverage at Groundswell, in percent. `after` is a floor ("80%+"). */
export const COVERAGE = { before: 30, after: 80 } as const;

/**
 * Mozeic's packages. The app and web ones both list the style dictionary as a
 * dependency on npm (read 2026-12-28), so one set of tokens feeds the two.
 */
export const MOZEIC_PARTS = {
  app: MOZEIC.names[0],
  web: MOZEIC.names[1],
  tokens: MOZEIC.names[2],
} as const;

export const ENGAGEMENT_STEPS = ["review", "plan", "ship", "handoff"] as const;
