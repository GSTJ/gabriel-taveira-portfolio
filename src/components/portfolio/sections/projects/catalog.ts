import { cache } from "react";

import { answeredOn, count, get } from "../live";
import { CATALOG_SNAPSHOT } from "./data";

/**
 * How many products and stores Curvinha's catalog has, from the public config
 * its own app reads, refreshed daily. Any failed or malformed answer falls
 * back to the snapshot as a whole, dated with its own `read`.
 */
export const getCatalog = cache(async (): Promise<typeof CATALOG_SNAPSHOT> => {
  try {
    const res = await get("https://api.curvinha.app/v1/config");
    const { catalog } = (await res.json()) as {
      catalog?: { products?: unknown; stores?: unknown };
    };
    return {
      read: answeredOn(res),
      products: count(catalog?.products),
      stores: count(catalog?.stores),
    };
  } catch {
    return CATALOG_SNAPSHOT;
  }
});
