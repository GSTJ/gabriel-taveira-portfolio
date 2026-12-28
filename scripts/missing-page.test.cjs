const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { LOCALES } = require("./get-og.js");

/**
 * The 404 page is static, so its status is whatever the build recorded. If a
 * Next upgrade stops recording it, every dead link quietly answers 200. The
 * `noindex` and the missing canonical are the safety net: with them, a wrong
 * status still can't put a dead link in search results.
 *
 * Without a build there is nothing to read, so it skips on a fresh clone. CI
 * builds first, and there a missing build fails.
 */
const BUILT = path.join(__dirname, "../.next/server/app");
const skip = !process.env.CI && !fs.existsSync(BUILT) && "no build";

const read = (locale, file) =>
  fs.readFileSync(path.join(BUILT, locale, file), "utf8");

for (const locale of LOCALES) {
  test(
    `the built 404 in ${locale} is a 404 that search skips`,
    { skip },
    () => {
      assert.equal(JSON.parse(read(locale, "missing.meta")).status, 404);

      const html = read(locale, "missing.html");
      const head = html.slice(0, html.indexOf("</head>"));
      assert.match(head, /<meta name="robots" content="noindex"\/>/);
      assert.doesNotMatch(head, /<link[^>]*(?:canonical|hreflang)/i);
    },
  );
}
