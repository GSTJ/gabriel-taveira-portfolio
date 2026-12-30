import { CURRICULUM_PDF, LINKEDIN } from "../../profile";

export const HERO_LINKS = {
  linkedin: LINKEDIN,
  pdf: CURRICULUM_PDF,
} as const;

export type HeroApp = {
  id: "meta" | "coinbase" | "abinbev" | "mm";
  name: string;
  /** The work row that says what he did there. */
  href: `#${string}`;
  /**
   * Where `src/images/hero/<id>.webp` came from. Store apps: the listing's
   * `artworkUrl512` (iTunes Lookup API) as PNG. Brand marks: the official
   * asset set on a full-bleed tile. Then resized to 192px, webp q82.
   */
  source: { store: string; artwork: string; fetched: string };
};

/** The four biggest names he worked with, left to right. */
export const HERO_APPS: readonly HeroApp[] = [
  {
    id: "meta",
    name: "Meta",
    href: "#work-meta",
    // No Meta app on the App Store wears the company mark, so the mark from
    // Meta's logo sits at 64% width on a white tile, as Meta's own icons do.
    source: {
      store:
        "https://commons.wikimedia.org/wiki/File:Meta_Platforms_Inc._logo_(cropped).svg",
      artwork:
        "https://upload.wikimedia.org/wikipedia/commons/0/05/Meta_Platforms_Inc._logo_%28cropped%29.svg",
      fetched: "2026-10-20",
    },
  },
  {
    id: "coinbase",
    name: "Coinbase",
    href: "#work-coinbase",
    source: {
      store:
        "https://apps.apple.com/us/app/coinbase-buy-crypto-stocks/id886427730",
      artwork:
        "https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/b4/bb/11/b4bb1146-1e34-ff68-70a1-64d133c0afae/AppIcon-0-0-1x_U007ephone-0-1-0-85-220.png/512x512bb.png",
      fetched: "2026-10-20",
    },
  },
  {
    id: "abinbev",
    name: "AB InBev",
    href: "#work-ze",
    source: {
      store: "https://www.ab-inbev.com/",
      artwork: "https://www.ab-inbev.com/images/Header/abinbev-logo.svg",
      fetched: "2026-12-24",
    },
  },
  {
    id: "mm",
    name: "Morgan & Morgan",
    // No work row: the section itself.
    href: "#work",
    source: {
      store: "https://apps.apple.com/us/app/morgan-morgan-mobile/id1605206916",
      artwork:
        "https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/6a/7b/8f/6a7b8f36-364e-4a86-b51c-d1e7238f2e23/AppIcon-0-0-1x_U007epad-0-1-85-220.png/512x512bb.png",
      fetched: "2026-10-20",
    },
  },
] as const;
