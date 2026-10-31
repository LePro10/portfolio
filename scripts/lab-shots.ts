/**
 * Standbilder der Lab-Seiten: öffnet jeden Lauf in einem kopflosen Chromium und legt ein
 * kleines JPEG nach public/lab-shots/<sammlung>/<lauf>.jpg. Die Bilder sind versioniert,
 * damit der Build ohne Browser auskommt.
 *
 *   pnpm lab:shots              nur fehlende Standbilder aufnehmen
 *   pnpm lab:shots --all        alle neu aufnehmen
 *   pnpm lab:shots websites/opus5 …   nur diese Läufe
 *
 * Braucht ein Chromium von Playwright (`npx playwright install chromium-headless-shell`)
 * oder CHROMIUM_PATH. Vorher `pnpm lab:build`, damit public/sites/ aktuell ist.
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { extname, join, normalize, sep } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright-core";
import { loadLab, shotsRoot } from "../src/lab/load.ts";

const PUBLIC = join(process.cwd(), "public");
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".gif": "image/gif", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".glb": "model/gltf-binary", ".mp4": "video/mp4", ".hdr": "application/octet-stream",
};
/** Seiten mit Intro brauchen einen Moment, bis das erste richtige Bild steht. */
const SETTLE_MS = 4500;

function chromiumPath(): string | undefined {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const cache = join(homedir(), process.platform === "darwin" ? "Library/Caches/ms-playwright" : ".cache/ms-playwright");
  if (!existsSync(cache)) return undefined;
  for (const dir of readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell")).sort().reverse()) {
    for (const sub of readdirSync(join(cache, dir))) {
      const exe = join(cache, dir, sub, "chrome-headless-shell");
      if (existsSync(exe)) return exe;
    }
  }
  return undefined;
}

/** Liefert public/ aus, mit SPA-Rückfall je Lauf wie deploy/Caddyfile. */
function serve(): Promise<{ url: string; close: () => void }> {
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    const site = /^\/sites\/([a-z0-9-]+)\/([a-z0-9-]+)/.exec(pathname);
    const candidates = [pathname, join(pathname, "index.html"), ...(site ? [`/sites/${site[1]}/${site[2]}/index.html`] : [])];
    for (const c of candidates) {
      const full = normalize(join(PUBLIC, c));
      if (!full.startsWith(PUBLIC + sep) || !existsSync(full) || !statSync(full).isFile()) continue;
      res.writeHead(200, { "Content-Type": TYPES[extname(full).toLowerCase()] ?? "application/octet-stream" });
      res.end(readFileSync(full));
      return;
    }
    res.writeHead(404).end();
  });
  return new Promise((ok) => server.listen(0, () => {
    const address = server.address();
    ok({ url: `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}`, close: () => server.close() });
  }));
}

const { values, positionals } = parseArgs({ allowPositionals: true, options: { all: { type: "boolean", default: false } } });
const all = loadLab().collections.flatMap((c) => c.runs);

// Standbilder gelöschter oder umbenannter Läufe entfernen.
const known = new Set(all.map((r) => `${r.collection}/${r.slug}.jpg`));
if (existsSync(shotsRoot())) {
  for (const collection of readdirSync(shotsRoot())) {
    for (const file of readdirSync(join(shotsRoot(), collection))) {
      if (!known.has(`${collection}/${file}`)) rmSync(join(shotsRoot(), collection, file));
    }
  }
}

const runs = all
  .filter((r) => (positionals.length ? positionals.includes(`${r.collection}/${r.slug}`) : values.all || !r.shot));
if (!runs.length) {
  console.log("✓ Alle Läufe haben ein Standbild");
  process.exit(0);
}
if (!existsSync(join(PUBLIC, "sites"))) {
  console.error("✗ public/sites fehlt — erst pnpm lab:build");
  process.exit(1);
}

const { url, close } = await serve();
const browser = await chromium.launch({
  executablePath: chromiumPath(),
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"],
});
// 1280 × 800 CSS-Pixel, halbe Auflösung: 640 × 400 reicht für Karten und bleibt klein.
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.5, reducedMotion: "no-preference" });
let done = 0;
for (const run of runs) {
  const target = join(shotsRoot(), run.collection, `${run.slug}.jpg`);
  mkdirSync(join(target, ".."), { recursive: true });
  const page = await context.newPage();
  try {
    await page.goto(url + run.href, { waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(run.shotWait ?? SETTLE_MS);
    if (run.shotScroll) {
      await page.evaluate((y) => window.scrollTo(0, y), run.shotScroll);
      await page.waitForTimeout(1200);
    }
    await page.screenshot({ path: target, type: "jpeg", quality: 74 });
    done++;
    console.log(`  ✓ ${run.collection}/${run.slug}`);
  } catch (e) {
    console.error(`  ✗ ${run.collection}/${run.slug}: ${(e as Error).message.split("\n")[0]}`);
  } finally {
    await page.close();
  }
}
await browser.close();
close();
console.log(`✓ ${done} von ${runs.length} Standbildern aufgenommen → public/lab-shots/`);
