const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  LOCALES,
  MANIFEST,
  PAGES,
  buildCards,
  cardFile,
  cardHash,
  inputsHash,
  readMessages,
} = require("./get-og.js");

/**
 * The headline changed once and the share card kept the old one for weeks,
 * because nothing tied the picture to its copy. These do. No browser: the
 * committed files are checked against what they were made from.
 */
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file));
const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));

/** Width, height and color type from a PNG's header. */
const png = (data) => {
  assert.equal(data.toString("latin1", 1, 4), "PNG");
  return {
    size: `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`,
    alpha: data[25] === 4 || data[25] === 6,
  };
};

test("the share cards are rendered from the current copy, fonts and icons", () => {
  assert.equal(
    manifest.inputs,
    inputsHash(buildCards()),
    "A share card is out of date. Run `pnpm get:og` and commit the result.",
  );
});

test("a changed headline makes the cards out of date", () => {
  const changed = buildCards((locale) => {
    const messages = readMessages(locale);
    messages.hero.title = `${messages.hero.title} Really.`;
    return messages;
  });
  assert.notEqual(manifest.inputs, inputsHash(changed));
});

for (const page of PAGES) {
  for (const locale of LOCALES) {
    test(`the ${page} card in ${locale} is 1200x630, light and hashed`, () => {
      const data = read(cardFile(page, locale));
      assert.equal(png(data).size, "1200x630");
      assert.equal(manifest[page][locale], cardHash(data));
      /** WhatsApp drops the preview when the image is much heavier. */
      assert.ok(data.length < 300_000, `${data.length} bytes`);
    });
  }
}

test("the share card folder holds only cards", () => {
  const cards = PAGES.flatMap((page) =>
    LOCALES.map((locale) => path.basename(cardFile(page, locale))),
  );
  assert.deepEqual(
    fs
      .readdirSync(path.join(root, "public/og"))
      .filter((file) => file.endsWith(".png"))
      .toSorted(),
    cards.toSorted(),
  );
});

test("every icon exists at its size", () => {
  for (const [file, size] of [
    ["src/app/apple-icon.png", "180x180"],
    ["public/icons/icon-192.png", "192x192"],
    ["public/icons/icon-512.png", "512x512"],
    ["public/icons/icon-maskable-512.png", "512x512"],
  ]) {
    assert.equal(png(read(file)).size, size, file);
  }
  /** iOS paints transparent pixels black. */
  assert.equal(png(read("src/app/apple-icon.png")).alpha, false);

  const ico = read("src/app/favicon.ico");
  const sizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const entry = 6 + i * 16;
    const offset = ico.readUInt32LE(entry + 12);
    const image = ico.subarray(offset, offset + ico.readUInt32LE(entry + 8));
    return png(image).size;
  });
  assert.deepEqual(sizes, ["16x16", "32x32", "48x48"]);
});

const filesIn = (dir) =>
  fs
    .readdirSync(path.join(root, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path.relative(
        path.join(root, dir),
        path.join(entry.parentPath, entry.name),
      ),
    );

/** What the site serves from its root: `public`, and Next's icons in `src/app`. */
const served = ["public", "src/app"].flatMap(filesIn);
const HOLE = /\$\{[^}]*\}/;
const IMAGE_PATH =
  /(?:["'`]|url\()\/(?!\/)((?:\$\{[^}]*\}|[^"'`()\s$])*?\.(?:avif|gif|ico|jpe?g|png|svg|webp))(?=["'`)?#])/g;

/**
 * The root-relative image paths in a source that match no served file, with
 * their lines. A `${}` stands for anything, so one file that fits is enough.
 */
const brokenImages = (source) =>
  source.split("\n").flatMap((text, i) => {
    if (/^\s*(?:\/?\*|\/\/)/.test(text)) return [];
    return [...text.matchAll(IMAGE_PATH)]
      .map(([, image]) => ({ line: i + 1, image }))
      .filter(({ image }) => {
        const parts = image.split(HOLE).map((part) => RegExp.escape(part));
        const fits = new RegExp(`^${parts.join(".+")}$`);
        return !served.some((file) => fits.test(file));
      });
  });

/**
 * To types, lint and the build an image path is only text, so a file that
 * moves away leaves a broken image on the page and everything green.
 */
test("every hard-coded image path in src has its file in public", () => {
  const broken = filesIn("src")
    .filter((file) => /\.(?:css|tsx?)$/.test(file))
    .flatMap((file) =>
      brokenImages(read(`src/${file}`).toString()).map(({ line, image }) => {
        const quote = HOLE.test(image) ? "`" : '"';
        const name = `${quote}${image.replace(/\.\w+$/, "")}${quote}`;
        return `src/${file}:${line} points at /${image}, which is not in public/, so the page would show a broken image. If the file is in src/images/, use imageUrl(${name}). If not, put it in public/.`;
      }),
    );
  assert.equal(broken.length, 0, `\n${broken.join("\n")}`);
});

test("a broken image path is caught and everything else left alone", () => {
  for (const line of [
    'src="/nope/lua.webp"',
    `src={\`/nope/room-\${theme}-\${lang}.webp\`}`,
    `src={\`/icons/nope-\${size}.png\`}`,
    "mask: url(/nope.svg)",
  ]) {
    assert.equal(brokenImages(line).length, 1, line);
  }
  for (const line of [
    'mask: url("/signature.svg") center',
    `src={\`/icons/icon-\${size}.png\`}`,
    'href="/icon.svg"',
    'href="/en-US/resume"',
    'src="https://example.com/nope.png"',
    " * `/anything.png` is a plain 404, not a locale.",
  ]) {
    assert.equal(brokenImages(line).length, 0, line);
  }
});
