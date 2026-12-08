/**
 * Post-build prerender step.
 * Visits every route in the SPA with headless Chrome, waits for React +
 * react-helmet-async to render, and writes the resulting HTML to disk so
 * crawlers see real per-page meta tags / schemas instead of the SPA shell.
 *
 * Trigger after `react-scripts build` via the build script in package.json.
 */

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const http = require("http");
const puppeteer = require("puppeteer");

const BUILD_DIR = path.join(__dirname, process.env.BUILD_PATH || "build");
const PORT = 8765;
const ORIGIN = `http://127.0.0.1:${PORT}`;

const ROUTES = [
  "/",
  "/about-us",
  "/pricing",
  "/consultation",
  "/faq",
  "/tools",
  "/tools/text-diagnosis",
  "/tools/image-diagnosis",
  "/tools/parasite-detector",
  "/tools/xray-analyzer",
  "/tools/prescription-analyzer",
  "/tools/grooming",
  "/tools/training",
  "/tools/breed-analysis",
  "/tools/name-generator",
  "/tools/qr-generator",
  "/tools/qr-scanner",
  "/tools/barcode-scanner",
  "/tools/pet-records",
  "/blogs",
  "/privacy-policy",
  "/terms-of-service",
  "/refund-policy",
  "/cookie-policy",
  "/medical-disclaimer",
];

function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on("error", () => {
          if (Date.now() - start > timeoutMs) {
            reject(new Error("Static server did not start in time"));
          } else {
            setTimeout(tick, 250);
          }
        });
    };
    tick();
  });
}

(async () => {
  if (!fs.existsSync(BUILD_DIR)) {
    console.error("[prerender] build/ does not exist — run `react-scripts build` first.");
    process.exit(1);
  }

  console.log(`[prerender] Starting static server on port ${PORT}…`);
  // Spawn the locally-installed `serve` binary directly (avoids npx + Windows spawn EINVAL)
  const serveBin = path.join(
    __dirname,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "serve.cmd" : "serve"
  );
  const server = spawn(
    serveBin,
    ["-s", BUILD_DIR, "-l", String(PORT), "--no-clipboard"],
    {
      stdio: ["ignore", "pipe", "pipe"],
      env: process.env,
      shell: process.platform === "win32",
    }
  );

  server.stdout.on("data", () => {});
  server.stderr.on("data", () => {});
  server.on("error", (e) => console.error("[prerender] serve error:", e.message));

  try {
    await waitForServer(ORIGIN);
  } catch (e) {
    console.error("[prerender] Server failed to start:", e.message);
    server.kill();
    process.exit(1);
  }

  console.log("[prerender] Launching headless Chrome…");
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  let okCount = 0;
  let failCount = 0;

  for (const route of ROUTES) {
    const url = `${ORIGIN}${route}`;
    const outDir = path.join(BUILD_DIR, route === "/" ? "" : route.replace(/^\/+/, ""));
    const outFile = path.join(outDir, "index.html");

    const page = await browser.newPage();
    page.setDefaultNavigationTimeout(45000);

    try {
      await page.goto(url, { waitUntil: "networkidle0" });

      // If the app redirected us away (e.g. an auth-gated tool bouncing to
      // /sign-up because Puppeteer has no logged-in session), don't snapshot
      // the wrong page under this route's URL — skip so real visitors fall
      // through to the plain SPA shell instead, which handles auth state
      // correctly on the client for every visitor.
      const landedPath = new URL(page.url()).pathname;
      if (landedPath !== route) {
        console.warn(`[prerender] ⚠ ${route} redirected to ${landedPath} — skipping (likely auth-gated)`);
        failCount++;
        continue;
      }

      // Allow Helmet a microtask to flush head tags
      await page.evaluate(() => new Promise((r) => setTimeout(r, 250)));

      // NOTE: mount-animated sections now use initial={false} (they render
      // straight at their final state, no fade-in race to settle), so there
      // is nothing to force here anymore. A blanket "flatten every opacity
      // style to 1" step used to live here — removed because it also caught
      // legitimate whileInView scroll-reveal animations (e.g. FeaturesSection)
      // that are SUPPOSED to start at opacity 0 until scrolled into view.
      // Forcing those to 1 in the static snapshot made the prerendered HTML
      // disagree with what React actually renders on hydration for that
      // element, which is a hydration mismatch (React error #418) — the
      // client then discards the mismatched subtree and rebuilds it, which
      // is the exact "10 seconds of full-page rebuild" defeat we introduced
      // hydrateRoot() to avoid in the first place.

      const html = await page.content();
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(outFile, html);
      console.log(`[prerender] ✓ ${route}  (${(html.length / 1024).toFixed(1)} KB)`);
      okCount++;
    } catch (e) {
      console.error(`[prerender] ✗ ${route} — ${e.message}`);
      failCount++;
    } finally {
      await page.close();
    }
  }

  await browser.close();
  server.kill();

  console.log(`\n[prerender] Done. ${okCount} ok / ${failCount} failed.`);
  process.exit(failCount === 0 ? 0 : 1);
})().catch((e) => {
  console.error("[prerender] Fatal:", e);
  process.exit(1);
});
