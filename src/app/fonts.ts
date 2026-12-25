import localFont from "next/font/local";

/**
 * Self-hosted, latin subset, instanced down from the Google Fonts variable
 * files (see `fonts/README.md`). Bricolage carries every word on the page, so
 * it is the one preload. Caveat is only Gabriel's handwriting, which writes
 * itself in after the text lands, so it can arrive a beat later.
 */
export const bricolage = localFont({
  src: "./fonts/bricolage.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-bricolage",
  /** globals.css declares two fallbacks tuned per width; one can't fit both. */
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "90% 100%" }],
});

export const caveat = localFont({
  src: "./fonts/caveat.woff2",
  weight: "560",
  display: "swap",
  preload: false,
  variable: "--font-caveat",
});

/**
 * Bricolage for print: two static instances (text optical size, full width).
 * Chrome prints a variable font as Type 3 glyphs that ATS parsers can't read;
 * a static TrueType embeds as real, extractable text. Only /resume loads it.
 * `swap` so the resume reads in the size-matched fallback while they load;
 * `scripts/get-pdf.js` waits for the fonts before it prints.
 */
export const bricolageText = localFont({
  src: [
    { path: "./fonts/bricolage-text-400.woff2", weight: "400" },
    { path: "./fonts/bricolage-text-640.woff2", weight: "640" },
  ],
  display: "swap",
  variable: "--font-bricolage-text",
});
