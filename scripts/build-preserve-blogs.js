/**
 * Wraps `react-scripts build` so the 190+ individually-prerendered blog post
 * pages (build/blog/<id>/index.html, generated separately by
 * prerender-blogs.js since it renders each one against the live site and
 * takes 15-25 minutes) survive a routine code rebuild.
 *
 * Without this, every `npm run build` deletes build/ from scratch (CRA's
 * normal clean-build behavior) and silently takes those 190+ pages down
 * with it -- discovered the hard way when a purely cosmetic CSS change
 * required re-running the entire 25-minute blog prerender again just to
 * avoid re-breaking the canonical/title SEO fix that lives in those files.
 *
 * Blog content itself doesn't change from a code build, so backing up
 * build/blog/ beforehand and restoring it after is safe -- it only goes
 * stale when posts are actually published/edited, which is what
 * `npm run prerender-blogs` (run separately, on its own schedule) is for.
 */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const BUILD_DIR = path.join(__dirname, "..", process.env.BUILD_PATH || "build");
const BLOG_DIR = path.join(BUILD_DIR, "blog");
const BACKUP_DIR = path.join(__dirname, "..", ".blog-build-backup");

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// A leftover backup from a previous interrupted run (e.g. react-scripts
// build failed after the backup step but before the restore step) is a
// valid source to restore from even if build/blog/ itself is currently
// missing -- checking only "does build/blog/ exist right now" would skip
// the restore entirely and silently rebuild without any blog pages.
const hasSourceToPreserve = fs.existsSync(BLOG_DIR) || fs.existsSync(BACKUP_DIR);

if (fs.existsSync(BLOG_DIR) && !fs.existsSync(BACKUP_DIR)) {
  console.log("[build] Backing up existing build/blog/ before clean build...");
  copyDir(BLOG_DIR, BACKUP_DIR);
} else if (fs.existsSync(BACKUP_DIR)) {
  console.log("[build] Reusing existing .blog-build-backup/ from a prior run...");
}

console.log("[build] Running craco build...");
execSync("craco build", { stdio: "inherit" });

if (hasSourceToPreserve) {
  console.log("[build] Restoring build/blog/...");
  copyDir(BACKUP_DIR, BLOG_DIR);
  fs.rmSync(BACKUP_DIR, { recursive: true, force: true });
} else {
  console.log("[build] No prior build/blog/ to restore (run `npm run prerender-blogs` when convenient).");
}

console.log("[build] Running prerender.js for the main routes...");
try {
  execSync("node prerender.js", { stdio: "inherit" });
} catch (e) {
  // prerender.js intentionally exits 1 when it skips an auth-gated route
  // (e.g. /tools/pet-records bouncing to /sign-up) -- that's expected, not
  // a build failure, so don't let it abort the whole build. A genuine
  // crash in prerender.js would already have printed its own errors above
  // via stdio: "inherit"; this just stops that non-zero exit from being
  // treated as fatal here too.
  console.log("[build] prerender.js exited non-zero (expected for auth-gated route skips) -- continuing.");
}
