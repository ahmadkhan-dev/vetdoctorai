# AI Vet Doctor — Tools & SEO Setup Guide

This guide documents everything that was added to give the site 13 separately
indexable tool pages, plus the steps required to deploy and rank them on Google.

---

## What was built

**13 individual tool pages**, each with unique URL, `<title>`, meta description,
keywords, canonical, OpenGraph, Twitter card and JSON-LD `SoftwareApplication`
schema:

| Tool | URL | Primary keyword target |
|---|---|---|
| AI Symptom Checker | `/tools/text-diagnosis` | pet symptom checker, AI vet triage |
| AI Image Diagnosis | `/tools/image-diagnosis` | dog rash identifier, vet AI photo |
| Parasite Detector | `/tools/parasite-detector` | identify tick on dog photo |
| X-Ray Analyzer | `/tools/xray-analyzer` | pet x-ray AI |
| Prescription Reader | `/tools/prescription-analyzer` | vet prescription decoder |
| Grooming Plan | `/tools/grooming` | dog grooming schedule |
| Training Coach | `/tools/training` | AI puppy training plan |
| Breed Analyzer | `/tools/breed-analysis` | dog breed identifier photo |
| Name Generator | `/tools/name-generator` | pet name generator |
| Pet ID QR Generator | `/tools/qr-generator` | pet QR code tag |
| Pet QR Scanner | `/tools/qr-scanner` | online QR reader for pet tags |
| Barcode Scanner | `/tools/barcode-scanner` | scan barcode from image |
| Health Records | `/tools/pet-records` | pet medical history app |

Plus an overview hub at `/tools` with `ItemList` schema linking to all 13.

**Shared infrastructure** (`src/pages/tools/_*`):
- `_toolHelpers.js` — fetch helpers, `formatResponseToHtml`, `requireAuth`
- `_ToolSeo.js` — Helmet head with Open Graph + JSON-LD
- `_ToolLayout.js` — consistent visual layout with breadcrumbs, image dropzone
  and result card

**Other files updated:**
- `src/App.js` — 14 new routes wired (overview + 13 tools)
- `public/sitemap.xml` — every tool URL listed with realistic priorities
- `public/robots.txt` — explicit `Allow: /tools/`
- `public/.htaccess` — SPA rewrite + caching + compression for Apache

---

## Deploying to your VPS / shared hosting

### 1. Build

```bash
cd vetdoctorai_client
npm install
npm run build
```

Upload everything inside `build/` to your web root (e.g. `public_html/`).

### 2. Server config — pick one

#### Apache (cPanel / shared hosting)

The `.htaccess` is already inside `public/` and ends up in `build/`. Just make
sure Apache has `mod_rewrite` enabled. If your host disables `.htaccess`, ask
support to enable `AllowOverride All` for your document root.

#### Nginx (your own VPS)

Add to your server block:

```nginx
server {
  listen 443 ssl http2;
  server_name aivetdoctor.com www.aivetdoctor.com;

  root /var/www/aivetdoctor/build;
  index index.html;

  # Long cache for hashed assets
  location /static/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }

  # Never cache the shell
  location = /index.html {
    add_header Cache-Control "no-cache, must-revalidate";
  }

  # SPA fallback — serves index.html for /tools/qr-generator etc.
  location / {
    try_files $uri $uri/ /index.html;
  }

  # API proxy to the Node backend
  location /api/ {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }
}
```

### 3. SSL

Use Let's Encrypt (`certbot --nginx` or the cPanel AutoSSL toggle). Then
uncomment the HTTPS redirect in `.htaccess`.

---

## Making the pages actually rank

Building separate pages was step 1. Ranking is the long game.

### Immediate (do today)

1. **Google Search Console** — add and verify the property; submit
   `https://aivetdoctor.com/sitemap.xml`.
2. **Bing Webmaster Tools** — same deal, separate property.
3. For each new tool URL, click *URL Inspection → Request indexing* in GSC.
4. Confirm there are no `noindex` tags on tool pages (there aren't — the SEO
   component sets `robots = index, follow`).

### Medium-term (1–2 weeks)

5. **Prerendering** — this is a Create React App SPA. Google can crawl JS but
   it's slower, less reliable and weaker for ranking. Add `react-snap`:

   ```bash
   npm install --save-dev react-snap
   ```

   Then in `package.json`:

   ```json
   "scripts": {
     "build": "react-scripts build && react-snap"
   },
   "reactSnap": {
     "include": [
       "/", "/about-us", "/pricing", "/blogs", "/faq",
       "/tools",
       "/tools/text-diagnosis", "/tools/image-diagnosis",
       "/tools/parasite-detector", "/tools/xray-analyzer",
       "/tools/prescription-analyzer", "/tools/grooming",
       "/tools/training", "/tools/breed-analysis",
       "/tools/name-generator", "/tools/qr-generator",
       "/tools/qr-scanner", "/tools/barcode-scanner",
       "/tools/pet-records"
     ]
   }
   ```

   And in `src/index.js`, swap `ReactDOM.createRoot` for hydrate logic per
   `react-snap` docs. After this every tool URL ships fully-rendered HTML —
   massive SEO win.

6. **Internal linking** — every blog post that mentions ticks should link to
   `/tools/parasite-detector`, every grooming post to `/tools/grooming`, etc.
   Use keyword-rich anchor text.

7. **Open Graph image** — add a 1200×630 social card per tool at
   `/public/og/<tool-id>.png` and pass it via `ogImage` prop to `ToolSeo`.

### Long-term (1–6 months)

8. **Content depth** — each tool page already has an "About" section, but
   1500-word guides with FAQs convert better and rank for long-tail. Add a
   `/tools/<id>/guide` post per tool when bandwidth allows.

9. **Backlinks** — vet directories, guest posts, Reddit answers, Quora.

10. **Core Web Vitals** — Tailwind CDN + FontAwesome CDN are slow. Inline
    critical CSS, self-host fonts, lazy-load FontAwesome. Run PageSpeed
    Insights monthly.

11. **Keyword research per tool** — Ahrefs / Ubersuggest. Pick 3–5 long-tail
    queries per tool and weave them into the About section copy.

---

## File map

```
vetdoctorai_client/
├── public/
│   ├── .htaccess           ← NEW — Apache SPA rewrite + caching
│   ├── robots.txt          ← updated — explicitly allows /tools/
│   └── sitemap.xml         ← updated — 13 tool URLs added
└── src/
    ├── App.js              ← updated — 14 new routes
    └── pages/
        ├── ToolsOverview.js          ← NEW — /tools hub with ItemList schema
        └── tools/
            ├── _toolHelpers.js       ← NEW — shared fetch / format helpers
            ├── _ToolSeo.js           ← NEW — reusable SEO head
            ├── _ToolLayout.js        ← NEW — consistent visual shell
            ├── TextDiagnosis.js      ← NEW
            ├── ImageDiagnosis.js     ← NEW
            ├── ParasiteDetector.js   ← NEW
            ├── XrayAnalyzer.js       ← NEW
            ├── PrescriptionAnalyzer.js  ← NEW
            ├── GroomingPlan.js       ← NEW
            ├── TrainingPlan.js       ← NEW
            ├── BreedAnalysis.js      ← NEW
            ├── NameGenerator.js      ← NEW
            ├── QRGenerator.js        ← NEW
            ├── QRScanner.js          ← NEW
            ├── BarcodeScanner.js     ← NEW
            └── HealthRecords.js      ← NEW
```

---

## Smoke-test checklist after deploy

1. `https://aivetdoctor.com/tools` loads and lists 13 cards.
2. Visit each tool URL directly (not via SPA navigation) — should load without
   404. If you see 404, the server rewrite is misconfigured.
3. View page source on `/tools/parasite-detector` — `<title>` should mention
   "Parasite & Insect Detector", and the JSON-LD block should contain
   `"@type": "SoftwareApplication"`.
4. Run [Rich Results Test](https://search.google.com/test/rich-results) on
   `/tools/parasite-detector` — should detect SoftwareApplication.
5. Run [PageSpeed Insights](https://pagespeed.web.dev/) on `/tools` — record
   the score so you can track improvements.
