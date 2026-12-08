const fs = require("fs");
const path = require("path");
const { getAllBlogsCJS } = require("../src/utils/api-cjs"); // path to your CJS API
//node scripts/generate-blogs-sitemap.js
const baseUrl = "https://aivetdoctor.com";

async function generateBlogSitemap() {
  try {
    const response = await getAllBlogsCJS();
    const blogs = response.data;

    const blogUrls = blogs
      .map(
        (blog) => `
  <url>
    <loc>${baseUrl}/blog/${blog.id}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
      )
      .join("");

    const sitemapPath = path.join(__dirname, "../public/sitemap.xml");
    let sitemapContent = fs.readFileSync(sitemapPath, "utf-8");

    sitemapContent = sitemapContent.replace("</urlset>", `${blogUrls}\n</urlset>`);

    fs.writeFileSync(sitemapPath, sitemapContent);

    console.log("✅ Dynamic blog URLs added to sitemap.xml successfully!");
  } catch (err) {
    console.error("❌ Failed to generate blog URLs:", err);
  }
}

generateBlogSitemap();
