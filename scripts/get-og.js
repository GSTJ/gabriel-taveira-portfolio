const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

/**
 * Renders the share cards into `public/og/<page>-<locale>.png`, 1200x630, one
 * per page and locale: home, resume and links. Static PNGs because the cards
 * need the self-hosted variable fonts, which next/og's renderer can't read (it
 * takes TTF/OTF/WOFF, no WOFF2, no variable axes).
 *
 * People see these 300 to 500px wide in a chat or a feed, so each one is a few
 * words set very large. Every word comes from the locale files, and every
 * asset is inlined, so a card's HTML is everything it is made of. The hash of
 * that HTML goes into `src/utils/og-images.json`, and `pnpm test` fails when
 * it no longer matches: change the headline, rerun `pnpm get:og`.
 */
const root = path.join(__dirname, "..");
const LOCALES = ["en-US", "pt-BR"];
const PAGES = ["home", "resume", "links"];
const MANIFEST = path.join(root, "src/utils/og-images.json");
const SITE = "gabrieltaveira.dev";

const read = (file) => fs.readFileSync(path.join(root, file));
const dataUri = (file, type) =>
  `data:${type};base64,${read(file).toString("base64")}`;
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const cardFile = (page, locale) => `public/og/${page}-${locale}.png`;

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Two quick strokes under a phrase, the ones `<PenUnderline>` draws. */
const pen = (phrase) =>
  `<span class="pen">${phrase}<svg viewBox="0 0 300 14" preserveAspectRatio="none"><path d="M3 9C70 4 150 3 297 6"/><path d="M40 12c60-4 140-5 220-3"/></svg></span>`;

/** `<pen>` in the locale string, the same tag the hero uses. */
const headline = (title) =>
  escapeHtml(title).replace(/&lt;pen&gt;(.*?)&lt;\/pen&gt;/, (_, phrase) =>
    pen(phrase),
  );

const baseCss = () => `
  @font-face { font-family: Bricolage; src: url(${dataUri("src/app/fonts/bricolage.woff2", "font/woff2")}); font-weight: 300 700; font-stretch: 90% 100%; }
  * { margin: 0; padding: 0; box-sizing: border-box; list-style: none; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #f6f6f3; color: #191917;
    font-family: Bricolage; font-weight: 420; letter-spacing: -0.01em; }
  .sign { position: absolute; left: 64px; top: 46px; width: 318px; height: 80px; background: #2343c9;
    -webkit-mask: url(${dataUri("public/signature.svg", "image/svg+xml")}) left center / contain no-repeat; }
  .site { position: absolute; left: 68px; bottom: 44px; font-size: 34px; font-weight: 520; color: #47463f; }
  h1 { position: absolute; left: 64px; line-height: 0.98; letter-spacing: -0.036em; font-weight: 380; font-stretch: 92%; }
  .pen { position: relative; white-space: nowrap; }
  .pen svg { position: absolute; left: 0; bottom: -0.17em; width: 100%; height: 0.28em; overflow: visible; }
  .pen path { fill: none; stroke: #2343c9; stroke-width: 6; stroke-linecap: round; vector-effect: non-scaling-stroke; }
`;

const card = (css, body) =>
  `<!doctype html><meta charset="utf-8"><style>${baseCss()}${css}</style><div class="sign"></div>${body}<p class="site">${SITE}</p>`;

/**
 * The hero's icons, placed by hand like the page's cluster: `x`, `y` is the
 * center in px. The names people know and his own two apps; a card this small
 * has no room for the full set.
 */
const APPS = [
  { id: "meta", x: 934, y: 302, size: 178, turn: -3 },
  { id: "coinbase", x: 776, y: 164, size: 140, turn: -7 },
  { id: "ze", x: 1092, y: 170, size: 146, turn: 6 },
  { id: "did", x: 1070, y: 452, size: 138, turn: -5 },
  { id: "groundswell", x: 936, y: 102, size: 104, turn: 5 },
  { id: "alfred", x: 858, y: 494, size: 112, turn: 5 },
  { id: "curvinha", x: 762, y: 366, size: 92, turn: -6 },
  { id: "pegada", x: 964, y: 556, size: 84, turn: 7 },
];

const home = ({ hero }) =>
  card(
    `h1 { top: 170px; width: 660px; font-size: 104px; text-wrap: balance; }
    .app { position: absolute; border-radius: 22.5%; translate: -50% -50%;
      box-shadow: 0 0 0 1px rgb(25 25 23 / 0.1), 0 2px 4px rgb(25 25 23 / 0.06), 0 22px 40px -20px rgb(25 25 23 / 0.35); }`,
    `<h1>${headline(hero.title)}</h1>${APPS.map(
      ({ id, x, y, size, turn }) =>
        `<img class="app" src="${dataUri(`public/hero/${id}.webp`, "image/webp")}" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;rotate:${turn}deg">`,
    ).join("")}`,
  );

/** "Gabriel Taveira, Resume": the name, then what the page is. */
const resume = ({ resume: copy, work }) => {
  const [name, kind] = copy.title.split(", ");
  const jobs = Object.entries(copy.jobs)
    .map(([id, bullets]) => ({
      title: work.items[id].title,
      /** A bullet with a live number has a `{placeholder}`, so it stays out. */
      bullets: bullets.filter((bullet) => !bullet.includes("{")),
    }))
    .slice(0, 5);
  return card(
    `h1 { top: 176px; font-size: 112px; }
    h1 b { display: block; font-weight: 640; }
    .role { position: absolute; left: 67px; top: 446px; width: 660px; font-size: 40px; line-height: 1.2; letter-spacing: -0.02em; color: #47463f; }
    .sheet { position: absolute; left: 768px; top: 84px; width: 520px; height: 680px; padding: 44px 46px; rotate: 5deg; background: #fff; border-radius: 6px;
      box-shadow: 0 0 0 1px rgb(25 25 23 / 0.08), 0 2px 4px rgb(25 25 23 / 0.06), 0 36px 70px -30px rgb(25 25 23 / 0.4); }
    .sheet h2 { font-size: 38px; font-weight: 640; letter-spacing: -0.03em; line-height: 1.1; }
    .sheet h2 + p { font-size: 17px; color: #47463f; margin-top: 4px; }
    .sheet h3 { margin: 22px 0 12px; padding-bottom: 7px; border-bottom: 1.5px solid #191917; font-size: 19px; font-weight: 640; }
    .sheet h4 { margin-top: 13px; font-size: 17px; font-weight: 640; letter-spacing: -0.015em; }
    .sheet li { position: relative; margin-top: 3px; padding-left: 15px; font-size: 14.5px; line-height: 1.34; color: #47463f; }
    .sheet li::before { content: ""; position: absolute; left: 2px; top: 8px; width: 4px; height: 4px; border-radius: 50%; background: #62615a; }`,
    `<h1><b>${escapeHtml(name)}</b>${pen(escapeHtml(kind))}</h1>
    <p class="role">${escapeHtml(copy.role)}</p>
    <div class="sheet"><h2>${escapeHtml(name)}</h2><p>${escapeHtml(copy.role)}</p><h3>${escapeHtml(copy.experienceTitle)}</h3>${jobs
      .map(
        ({ title, bullets }) =>
          `<h4>${escapeHtml(title)}</h4><ul>${bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>`,
      )
      .join("")}</div>`,
  );
};

/** A channel's icon, lifted from the component so the two can't drift. */
const channelIcon = (icons, id) => {
  const svg = new RegExp(`\\b${id}: \\(\\s*(<svg[\\s\\S]*?</svg>)`).exec(
    icons,
  )?.[1];
  if (!svg) throw new Error(`No icon for ${id} in ui/icons.tsx`);
  return svg;
};

const links = ({ links: copy, contact }) => {
  const icons = read("src/components/portfolio/ui/icons.tsx").toString();
  return card(
    `h1 { top: 218px; width: 560px; font-size: 128px; font-weight: 640; }
    ul { position: absolute; left: 700px; right: 64px; top: 50px; border-top: 2px solid #d9d7cf; }
    li { display: flex; align-items: center; gap: 28px; height: 105px; border-bottom: 2px solid #d9d7cf; font-size: 50px; font-weight: 520; letter-spacing: -0.03em; }
    li svg { width: 46px; height: 46px; fill: none; stroke: #47463f; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }`,
    `<h1>${escapeHtml(copy.title)}</h1><ul>${Object.entries(contact.channels)
      .map(
        ([id, label]) =>
          `<li>${channelIcon(icons, id)}${escapeHtml(label)}</li>`,
      )
      .join("")}</ul>`,
  );
};

const TEMPLATES = { home, resume, links };

const readMessages = (locale) =>
  JSON.parse(read(`src/i18n/locales/${locale}.json`));

/** Every card as finished HTML. `messagesFor` is a test's way in. */
const buildCards = (messagesFor = readMessages) =>
  LOCALES.flatMap((locale) => {
    const messages = messagesFor(locale);
    return PAGES.map((page) => ({
      page,
      locale,
      html: TEMPLATES[page](messages),
    }));
  });

/** One hash over everything the cards are rendered from. */
const inputsHash = (cards) =>
  sha256(cards.map((c) => `${c.page}-${c.locale}\n${c.html}`).join("\n"));

/** Short, for the card's URL: a new picture gets a new address. */
const cardHash = (png) => sha256(png).slice(0, 8);

const getOg = async () => {
  const puppeteer = require("puppeteer");
  const executablePath =
    process.env.PUPPETEER_EXECUTABLE_PATH ?? process.env.CHROME_BIN;
  const browser = await puppeteer.launch({
    headless: "new",
    ...(executablePath ? { executablePath } : {}),
    args: ["--disable-dev-shm-usage", "--no-first-run"],
  });
  fs.mkdirSync(path.join(root, "public/og"), { recursive: true });

  const cards = buildCards();
  const manifest = Object.fromEntries(PAGES.map((page) => [page, {}]));
  const rendered = await Promise.all(
    cards.map(async ({ page, locale, html }) => {
      const tab = await browser.newPage();
      await tab.setViewport({ width: 1200, height: 630 });
      await tab.setContent(html, { waitUntil: "load" });
      await tab.evaluate(() => document.fonts.ready);
      const png = Buffer.from(await tab.screenshot());
      return { page, locale, png };
    }),
  );
  await browser.close();

  for (const { page, locale, png } of rendered) {
    fs.writeFileSync(path.join(root, cardFile(page, locale)), png);
    manifest[page][locale] = cardHash(png);
  }
  manifest.inputs = inputsHash(cards);
  fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
};

module.exports = {
  LOCALES,
  PAGES,
  MANIFEST,
  buildCards,
  cardFile,
  cardHash,
  inputsHash,
  readMessages,
};

if (require.main === module) void getOg();
