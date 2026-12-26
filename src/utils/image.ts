import "server-only";
import type { StaticImageData } from "next/image";

/**
 * The URL of `src/images/<name>.webp`, with its content hash in the name, so a
 * browser keeps the file for good instead of asking again after four hours.
 *
 * Server only: a client component gets the URL as a prop, or every image on
 * the site would be listed in its bundle. `?url` is for the same reason: Next
 * adds any import that ends in an image extension to the page's JavaScript,
 * blur data included, even from a server component.
 *
 * The pages are prerendered, so a missing file fails the build.
 */
export const imageUrl = (name: string) =>
  (require(`../images/${name}.webp?url`) as { default: StaticImageData })
    .default.src;
