const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");

(async () => {
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
  const page = await browser.newPage();

  page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));
  page.on("console", (msg) => console.log("CONSOLE:", msg.type(), msg.text()));
  page.on("requestfailed", (req) => console.log("REQUEST FAILED:", req.url(), req.failure()?.errorText));
  page.on("response", async (res) => {
    if (res.url().includes("/api/ai/chat")) {
      console.log("API RESPONSE:", res.status(), res.url());
      try {
        const body = await res.text();
        console.log("API BODY:", body.slice(0, 1500));
      } catch (e) {
        console.log("Could not read body:", e.message);
      }
    }
  });

  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("user", JSON.stringify({ id: 1, name: "Test User", email: "test@test.com" }));
  });

  await page.goto("https://aivetdoctor.com/tools/prescription-analyzer?v=" + Date.now(), { waitUntil: "domcontentloaded", timeout: 30000 });
  await new Promise((r) => setTimeout(r, 2000));

  // Create a minimal valid PNG (1x1 white pixel) to upload as the "prescription" image
  const pngPath = path.join(__dirname, "test_prescription.png");
  const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
  fs.writeFileSync(pngPath, Buffer.from(pngBase64, "base64"));

  const fileInput = await page.$('input[type="file"]');
  if (!fileInput) {
    console.log("NO FILE INPUT FOUND");
    await browser.close();
    return;
  }
  await fileInput.uploadFile(pngPath);
  await new Promise((r) => setTimeout(r, 1000));

  const buttons = await page.$$eval("button", (btns) => btns.map((b) => b.textContent.trim()));
  console.log("Buttons found:", JSON.stringify(buttons));

  // Click the analyze/read button
  const clicked = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find((b) => /read prescription/i.test(b.textContent));
    if (btn) { btn.click(); return true; }
    return false;
  });
  console.log("Clicked analyze button:", clicked);

  await new Promise((r) => setTimeout(r, 15000));

  const cardState = await page.evaluate(() => {
    const card = document.querySelector(".ai-response-card");
    return {
      hasResponseContent: !!document.querySelector(".ai-response-content"),
      cardText: card ? card.innerText.slice(0, 800) : "CARD NOT FOUND",
    };
  });
  console.log("--- Response card state after 15s ---");
  console.log(JSON.stringify(cardState, null, 2));

  fs.unlinkSync(pngPath);
  await browser.close();
})();
