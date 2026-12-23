import type { WorkItem } from "../work/data";

/** The two leadership figures belong to his career, not a particular job. */
export const SERVICES = [
  { id: "leadership" },
  { id: "migrations", work: "alfred" },
  { id: "audit", work: "xteam" },
  { id: "systems", work: "ze" },
] as const satisfies readonly { id: string; work?: WorkItem["id"] }[];

export const ENGAGEMENT_STEPS = ["review", "plan", "ship", "handoff"] as const;
