import localFont from "next/font/local";

/**
 * Self-hosted, latin subset, instanced down from the Google Fonts variable
 * files (see `fonts/README.md`). Bricolage carries every word on the page, so
 * it is the one preload. Caveat is only Gabriel's handwriting, which writes
 * itself in after the text lands, so it can arrive a beat later.
 *
 * Each comes in two files. The first has the letters English and Portuguese use
 * (for Caveat, the ones his short notes are written in). `Rest` has every other
 * one, and its `unicode-range` makes the browser fetch it only when one of those
 * is on the page, like a visitor's name in the contact form. The ranges are
 * literals because next/font reads them at build time.
 */
export const bricolage = localFont({
  src: "./fonts/bricolage-core.woff2",
  weight: "300 700",
  display: "swap",
  variable: "--font-bricolage",
  /** globals.css declares two fallbacks tuned per width; one can't fit both. */
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "90% 100%" }],
});

export const bricolageRest = localFont({
  src: "./fonts/bricolage-rest.woff2",
  weight: "300 700",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "90% 100%" },
    {
      prop: "unicode-range",
      value:
        "U+00A1-00A3, U+00A5-00A8, U+00AB-00AC, U+00AE-00AF, U+00B1, U+00B3-00B6, U+00B8-00B9, U+00BB-00BF, U+00C4-00C6, U+00C8, U+00CB-00CC, U+00CE-00D2, U+00D6, U+00D8-00D9, U+00DB, U+00DD-00DF, U+00E4-00E6, U+00E8, U+00EB-00EC, U+00EE-00F2, U+00F6-00F9, U+00FB, U+00FD-00FF, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+2002, U+2009, U+200B, U+201A, U+201E, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2191, U+2193",
    },
  ],
});

export const caveatRest = localFont({
  src: "./fonts/caveat-rest.woff2",
  weight: "560",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0022-0025, U+002A-002B, U+002F, U+003B-003E, U+0040-004E, U+0051-0052, U+0054-0060, U+007B-007E, U+00A0-00DF, U+00E4-00E6, U+00E8, U+00EB-00EC, U+00EE-00F2, U+00F6-00F9, U+00FB-00FF, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+2013-2014, U+2018, U+201A, U+201C-201E, U+2022, U+2026, U+2032-2033, U+2039-203A, U+2044, U+20AC, U+2122, U+2212",
    },
  ],
});

export const caveat = localFont({
  src: "./fonts/caveat-core.woff2",
  weight: "560",
  display: "swap",
  preload: false,
  variable: "--font-caveat",
});

/**
 * Bricolage for print: two static instances (text optical size, full width).
 * Chrome prints a variable font as Type 3 glyphs that ATS parsers can't read;
 * a static TrueType embeds as real, extractable text. Only /resume loads it.
 */
export const bricolageText = localFont({
  src: [
    { path: "./fonts/bricolage-text-400.woff2", weight: "400" },
    { path: "./fonts/bricolage-text-640.woff2", weight: "640" },
  ],
  display: "block",
  variable: "--font-bricolage-text",
});
