const fs = require("fs");
const path = require("path");

/**
 * Renders every icon the site ships from one drawing: the G of his signature,
 * the path inside `src/app/icon.svg`. Rerun after changing that path, the blue
 * or a cut below: `pnpm get:icons`.
 *
 * Two cuts, the way a typeface has optical sizes. His G is half as wide as it
 * is tall and closes up in a 16px tab, so `small` runs wider, taller and a
 * touch heavier. `large` stays close to the signature.
 */
const root = path.join(__dirname, "..");
const PEN = "#2343c9";
const TILE = 64;

/** `height`: the glyph's share of the tile. `weight`: extra stroke, in path units. */
const CUTS = {
  small: { height: 0.86, stretch: 1.5, weight: 60 },
  large: { height: 0.68, stretch: 1.22, weight: 0 },
  /** Android crops to any shape inside a circle 80% of the tile wide. */
  maskable: { height: 0.54, stretch: 1.22, weight: 0 },
};

/** Five decimals are finer than a pixel of the largest icon. */
const round = (n) => Number(n.toFixed(5));

/**
 * The drawing is a potrace path, y up. `ink` is its bounding box and center of
 * mass, measured in the browser, so the G centers by what is drawn. Sideways
 * it sits halfway between the two: by the box alone it leans left, since the
 * stem side carries most of the ink.
 */
const icon = (d, ink, { height, stretch, weight }, radius = 0) => {
  const scale = (TILE * height) / (ink.height + weight);
  const x = (ink.x + ink.width / 2 + ink.massX) / 2;
  const y = ink.y + ink.height / 2;
  const move = `translate(${TILE / 2} ${TILE / 2}) scale(${round(scale * stretch)} ${round(-scale)}) translate(${round(-x)} ${round(-y)})`;
  const outline = weight
    ? ` stroke="#fff" stroke-width="${weight}" stroke-linejoin="round"`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE} ${TILE}"><rect width="${TILE}" height="${TILE}"${radius ? ` rx="${radius}"` : ""} fill="${PEN}"/><path transform="${move}" fill="#fff"${outline} d="${d}"/></svg>\n`;
};

/** An .ico holding PNGs, which every browser since IE 11 reads. */
const ico = (images) => {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  for (const [i, { size, png }] of images.entries()) {
    const at = 6 + i * 16;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  }
  return Buffer.concat([header, ...images.map((image) => image.png)]);
};

/** Runs in the page. */
const measure = (d) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const glyph = document.createElementNS("http://www.w3.org/2000/svg", "path");
  glyph.setAttribute("d", d);
  svg.append(glyph);
  document.body.append(svg);
  const { x, y, width, height } = glyph.getBBox();
  svg.remove();

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width / 10);
  canvas.height = Math.ceil(height / 10);
  const context = canvas.getContext("2d");
  context.scale(0.1, 0.1);
  context.translate(-x, -y);
  // eslint-disable-next-line unicorn/no-array-fill-with-reference-type -- a canvas context, not an array.
  context.fill(new Path2D(d));
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let mass = 0;
  let moment = 0;
  for (let i = 3; i < data.length; i += 4) {
    mass += data[i];
    moment += data[i] * (((i - 3) / 4) % canvas.width);
  }
  return { x, y, width, height, massX: x + (moment / mass) * 10 };
};

const getIcons = async () => {
  const puppeteer = require("puppeteer");
  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ?? process.env.CHROME_BIN;
  const source = path.join(root, "src/app/icon.svg");
  const d = / d="([^"]+)"/.exec(fs.readFileSync(source, "utf8"))?.[1];
  if (!d) throw new Error("No path in src/app/icon.svg");

  const browser = await puppeteer.launch({
    headless: "new",
    ...(executablePath ? { executablePath } : {}),
    args: ["--disable-dev-shm-usage", "--no-first-run"],
  });
  const blank = await browser.newPage();
  const ink = await blank.evaluate(measure, d);

  /** Opaque for the full-bleed ones, transparent corners for the rest. */
  const render = async (svg, size, omitBackground = true) => {
    const page = await browser.newPage();
    await page.setViewport({ width: size, height: size });
    await page.setContent(
      `<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`,
    );
    const png = await page.screenshot({ omitBackground });
    await page.close();
    return Buffer.from(png);
  };

  const small = icon(d, ink, CUTS.small, 14);
  const large = icon(d, ink, CUTS.large, 14);
  const [tabs, apple, icon192, icon512, maskable] = await Promise.all([
    Promise.all(
      [16, 32, 48].map(async (size) => ({
        size,
        png: await render(small, size),
      })),
    ),
    /** Square and full bleed: iOS rounds it. */
    render(icon(d, ink, CUTS.large), 180, false),
    render(large, 192),
    render(large, 512),
    render(icon(d, ink, CUTS.maskable), 512, false),
  ]);
  await browser.close();

  fs.mkdirSync(path.join(root, "public/icons"), { recursive: true });
  for (const [file, data] of [
    ["src/app/icon.svg", small],
    ["src/app/favicon.ico", ico(tabs)],
    ["src/app/apple-icon.png", apple],
    ["public/icons/icon-192.png", icon192],
    ["public/icons/icon-512.png", icon512],
    ["public/icons/icon-maskable-512.png", maskable],
  ]) {
    fs.writeFileSync(path.join(root, file), data);
  }
};

void getIcons();
