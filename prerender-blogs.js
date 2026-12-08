/**
 * Prerenders every published blog post (/blog/:id) to static HTML.
 *
 * Unlike prerender.js, this renders against the LIVE production domain
 * (https://aivetdoctor.com) rather than a local `serve` instance — BlogDetails.js
 * fetches its content from a relative /api/blogs/:id, which only resolves
 * correctly when there's a real backend behind that origin. A local static
 * file server has no such backend, so every fetch failed instantly and the
 * page silently stayed on whatever Helmet state was already on the page
 * (the homepage's, from the SPA-shell fallback) — captured and saved as if
 * it were correct. Hitting the real domain means the real backend answers,
 * the blog actually loads, and the resulting HTML is what gets saved.
 *
 * This only works when the CURRENTLY LIVE site already serves working
 * client-side blog pages (which it does — this script never touches
 * production, it only reads from it and writes to the local build/ dir).
 *
 * Kept separate from the main build's prerender step on purpose: there are
 * 190+ posts and growing, so baking this into every `npm run build` would
 * make routine deploys dramatically slower for content that usually hasn't
 * changed. Run this on its own after `npm run build`, and re-run it
 * whenever posts are published or edited:
 *
 *   npm run build
 *   npm run prerender-blogs
 */

const fs = require("fs");
const path = require("path");
const https = require("https");
const puppeteer = require("puppeteer");

const BUILD_DIR = path.join(__dirname, process.env.BUILD_PATH || "build");
const ORIGIN = "https://aivetdoctor.com";
const BLOGS_API = `${ORIGIN}/api/blogs/all`;
// A generic title/canonical means the blog Helmet never actually mounted
// (fetch failed, or page.content() was captured before it rendered) --
// never save that as if it were a real prerendered page.
const GENERIC_TITLE = "AI Veterinary Doctor | 24/7 Online Pet Health Consultation";

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = "";
        res.on("data", (c) => (data += c));
        res.on("end", () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(e);
          }
        });
      })
      .on("error", reject);
  });
}

(async () => {
  if (!fs.existsSync(BUILD_DIR)) {
    console.error("[prerender-blogs] build/ does not exist — run `react-scripts build` first.");
    process.exit(1);
  }

  console.log("[prerender-blogs] Fetching published blog list…");
  const allBlogs = await fetchJson(BLOGS_API);
  const published = allBlogs.filter((b) => b.status === "Publish");
  console.log(`[prerender-blogs] ${published.length} published posts to prerender (from live site).`);

  console.log("[prerender-blogs] Launching headless Chrome…");
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  let okCount = 0;
  let failCount = 0;
  const failedIds = [];

  for (const blog of published) {
    const route = `/blog/${blog.id}`;
    const url = `${ORIGIN}${route}?prerender=1`;
    const outDir = path.join(BUILD_DIR, "blog", String(blog.id));
    const outFile = path.join(outDir, "index.html");

    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(45000);

    try {
      await page.goto(url, { waitUntil: "networkidle0" });

      // Wait for the real per-post title to land, not just "some network
      // activity settled" -- that's exactly the signal that was missing
      // before and let broken snapshots through silently.
      await page.waitForFunction(
        (generic) => document.title && document.title !== generic + " | AI Vet Doctor" && !document.title.startsWith("AI Veterinary Doctor |"),
        { timeout: 20000 },
        GENERIC_TITLE
      );
      await page.evaluate(() => new Promise((r) => setTimeout(r, 250)));

      const title = await page.title();
      if (title.startsWith("AI Veterinary Doctor |")) {
        throw new Error(`still generic title after wait: "${title}"`);
      }

      const html = await page.content();
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(outFile, html);
      okCount++;
      if (okCount % 20 === 0) {
        console.log(`[prerender-blogs] ...${okCount}/${published.length} done`);
      }
    } catch (e) {
      console.error(`[prerender-blogs] ✗ ${route} — ${e.message}`);
      failCount++;
      failedIds.push(blog.id);
    } finally {
      await page.close();
    }
  }

  await browser.close();

  console.log(`\n[prerender-blogs] Done. ${okCount} ok / ${failCount} failed.`);
  if (failedIds.length) console.log("[prerender-blogs] Failed IDs:", failedIds.join(", "));
  process.exit(failCount === 0 ? 0 : 1);
})().catch((e) => {
  console.error("[prerender-blogs] Fatal:", e);
  process.exit(1);
});
