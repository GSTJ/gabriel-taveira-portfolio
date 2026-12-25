const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { LOCALES } = require("./get-og.js");

/**
 * The 404 page is static, so its status is whatever the build recorded. If a
 * Next upgrade stops recording it, every dead link quietly answers 200. CI
 * builds before it tests; without a build there is nothing to read.
 */
const BUILT = path.join(__dirname, "../.next/server/app");

test(
  "the prerendered 404 answers with a 404",
  { skip: !fs.existsSync(BUILT) && "no build" },
  () => {
    for (const locale of LOCALES) {
      const meta = path.join(BUILT, locale, "missing.meta");
      assert.equal(JSON.parse(fs.readFileSync(meta, "utf8")).status, 404);
    }
  },
);
