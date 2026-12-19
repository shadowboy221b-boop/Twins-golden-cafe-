/**
 * Turns the production build into a plain static website.
 *
 * Hostinger Premium Web Hosting serves files only — it can't run Node. So after
 * `npm run build`, this starts the built server once, visits every page (found
 * by following links from the home page), and saves each one as HTML next to
 * the client assets:
 *
 *   dist-static/index.html
 *   dist-static/menu/index.html
 *   dist-static/404.html
 *   dist-static/.htaccess
 *   dist-static/assets/…
 *
 * That folder is exactly what goes into public_html. Every page must come back
 * 200 or the export fails — a broken page never gets published.
 *
 *   npm run build && node scripts/export-static.mjs
 */
import { execFileSync, spawn } from "node:child_process";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/** The day of the commit being deployed, as YYYY-MM-DD; today if git is quiet. */
function commitDay() {
  try {
    return execFileSync("git", ["log", "-1", "--format=%cs"], { encoding: "utf8" }).trim();
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

const ROOT = process.cwd();
const SERVER_ENTRY = join(ROOT, ".output/server/index.mjs");
const CLIENT_DIR = join(ROOT, ".output/public");
const OUT = join(ROOT, "dist-static");
const PORT = Number(process.env.EXPORT_PORT ?? 4790);
const ORIGIN = `http://127.0.0.1:${PORT}`;
/** where the exported pages will actually live, for the sitemap */
const SITE = "https://twinsgoldencafe.com";

const exists = (p) =>
  stat(p).then(
    () => true,
    () => false,
  );

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exitCode = 1;
  throw new Error(message);
}

async function waitForServer(timeoutMs = 60_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const res = await fetch(`${ORIGIN}/`);
      if (res.ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  fail(`server did not answer on ${ORIGIN} within ${timeoutMs / 1000}s`);
}

/** Internal page links only: "/menu", "/about" — not assets, anchors or other sites. */
function pageLinks(html) {
  const found = new Set();
  for (const m of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/g)) {
    const href = m[1];
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const path = href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
    if (/\.[a-z0-9]+$/i.test(path)) continue; // a file, not a page
    found.add(path);
  }
  return found;
}

function fileFor(path) {
  return path === "/" ? join(OUT, "index.html") : join(OUT, path.slice(1), "index.html");
}

async function main() {
  if (!(await exists(SERVER_ENTRY))) fail("no server build found — run `npm run build` first");
  if (!(await exists(CLIENT_DIR))) fail("no client build found at .output/public");

  await rm(OUT, { recursive: true, force: true });
  await cp(CLIENT_DIR, OUT, { recursive: true });

  const server = spawn(process.execPath, [SERVER_ENTRY], {
    env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1", NITRO_PORT: String(PORT) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let serverLog = "";
  server.stdout.on("data", (d) => (serverLog += d));
  server.stderr.on("data", (d) => (serverLog += d));

  try {
    await waitForServer();

    // Pages nothing links to still have to exist. The staff office is reached
    // by typing the address, and is kept out of the navigation on purpose.
    const queue = ["/", "/staff"];
    const seen = new Set(queue);
    const written = [];

    while (queue.length) {
      const path = queue.shift();
      const res = await fetch(ORIGIN + path, { redirect: "follow" });
      const type = res.headers.get("content-type") ?? "";
      if (res.status !== 200 || !type.includes("text/html")) {
        fail(`${path} returned ${res.status} (${type || "no content-type"})\n${serverLog}`);
      }
      const html = await res.text();
      if (html.includes(`127.0.0.1:${PORT}`) || html.includes(`localhost:${PORT}`)) {
        fail(`${path} contains a link back to the local export server`);
      }

      const file = fileFor(path);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, html);
      written.push(path);

      for (const link of pageLinks(html)) {
        if (!seen.has(link)) {
          seen.add(link);
          queue.push(link);
        }
      }
    }

    // The site's own "page not found" screen, for addresses that don't exist.
    // It is served from many different addresses, so it says so in its title
    // and asks search engines to leave it out of their index.
    const missing = await fetch(`${ORIGIN}/__page-that-does-not-exist__`);
    if (missing.status !== 404) fail(`not-found page returned ${missing.status}, expected 404`);
    const notFound = (await missing.text())
      .replace(/<title>[^<]*<\/title>/, "<title>Page not found — Twin&#x27;s Golden Cafe</title>")
      .replace("<head>", '<head><meta name="robots" content="noindex, follow"/>');
    await writeFile(join(OUT, "404.html"), notFound);

    // Hostinger rules. Vite normally copies this from public/, but it is a
    // dotfile and the site depends on it, so make sure it is there.
    if (!(await exists(join(OUT, ".htaccess")))) {
      await cp(join(ROOT, "public/.htaccess"), join(OUT, ".htaccess"));
    }

    // The sitemap is written from the pages that were just exported, not
    // copied from a file somebody has to remember to edit.
    //
    // It used to be hand-maintained in public/, and it went wrong in both of
    // the ways a hand-maintained sitemap goes wrong: the dates said September
    // while the pages had changed a dozen times since, and a new post was
    // published without being added, so the one page written that week was
    // the one page Google was not told about. The crawl above already knows
    // every address that exists; this just writes them down.
    const day = commitDay();
    const weight = (path) => {
      if (path === "/") return ["weekly", "1.0"];
      if (path === "/menu") return ["weekly", "0.9"];
      if (path === "/combos" || path === "/korean-fried-chicken") return ["weekly", "0.8"];
      if (path === "/contact" || path === "/blog") return ["monthly", "0.7"];
      return ["monthly", "0.6"];
    };
    // the staff office is reached by typing the address and is deliberately
    // not advertised, so it is crawled and exported but not listed
    const listed = written.filter((path) => path !== "/staff").sort();
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...listed.map((path) => {
        const [freq, pri] = weight(path);
        const loc = path === "/" ? `${SITE}/` : `${SITE}${path}`;
        return [
          "  <url>",
          `    <loc>${loc}</loc>`,
          `    <lastmod>${day}</lastmod>`,
          `    <changefreq>${freq}</changefreq>`,
          `    <priority>${pri}</priority>`,
          "  </url>",
        ].join("\n");
      }),
      "</urlset>",
      "",
    ].join("\n");
    await writeFile(join(OUT, "sitemap.xml"), xml);
    console.log(`  sitemap    → ${listed.length} pages, lastmod ${day}`);

    console.log(`\n✔ Exported ${written.length} pages to dist-static/`);
    for (const p of written) console.log(`  ${p.padEnd(10)} → ${fileFor(p).slice(OUT.length + 1)}`);
    console.log("  404        → 404.html");
    console.log("  rules      → .htaccess");
  } finally {
    server.kill();
  }
}

main().catch((err) => {
  if (!process.exitCode) {
    console.error(err);
    process.exitCode = 1;
  }
});
