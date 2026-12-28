const fs = require("fs");
const path = require("path");

/**
 * Renders the podcast covers at 208px from the 320px ones, for the contact
 * sheet's `srcset`: a phone shows them 67px wide, so three device pixels each
 * need 201. Rerun after adding or changing a cover: `pnpm get:thumbs`.
 *
 * Webp at 0.6: half the bytes of the 320s, and at the size a phone shows them
 * even the worst cover looks the same next to its original.
 */
const COVERS = path.join(__dirname, "..", "src/images/notes/space-cast");
const WIDTH = 208;
const HEIGHT = 117;
const QUALITY = 0.6;

/** Runs in the page. */
const shrink = async (source, width, height, quality) => {
  const image = new Image();
  image.src = source;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/webp", quality);
};

const getThumbs = async () => {
  const puppeteer = require("puppeteer");
  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ?? process.env.CHROME_BIN;
  const browser = await puppeteer.launch({
    headless: "new",
    ...(executablePath ? { executablePath } : {}),
    args: ["--disable-dev-shm-usage", "--no-first-run"],
  });
  const page = await browser.newPage();

  const out = path.join(COVERS, String(WIDTH));
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out);
  const covers = fs
    .readdirSync(path.join(COVERS, "320"))
    .filter((file) => file.endsWith(".webp"));
  await Promise.all(
    covers.map(async (file) => {
      const cover = fs.readFileSync(path.join(COVERS, "320", file), "base64");
      const thumb = await page.evaluate(
        shrink,
        `data:image/webp;base64,${cover}`,
        WIDTH,
        HEIGHT,
        QUALITY,
      );
      fs.writeFileSync(
        path.join(out, file),
        Buffer.from(thumb.split(",")[1], "base64"),
      );
    }),
  );
  await browser.close();
};

void getThumbs();
