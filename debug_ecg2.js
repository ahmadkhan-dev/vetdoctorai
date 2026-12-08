const puppeteer = require("puppeteer");
(async () => {
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));

  await page.goto("https://aivetdoctor.com/tools/ecg-interpreter.html?v=" + Date.now(), { waitUntil: "networkidle0", timeout: 30000 });
  await page.type("#ecgPatientName", "Max");
  await page.type("#ecgAge", "6 years");
  await page.type("#ecgBreed", "Labrador");
  await page.type("#ecgHR", "140");
  await page.type("#ecgFindings", "Single lead rhythm strip showing sustained abnormal rhythm, heart rate 140 bpm with variability 125-159 bpm.");
  await page.click("#analyzeBtn");
  await page.waitForFunction(() => {
    const el = document.getElementById("rhythmResult");
    return el && !el.textContent.includes("Analyzing") && el.textContent.trim().length > 0;
  }, { timeout: 45000 });

  const info = await page.evaluate(() => ({
    diagnosisText: document.getElementById("diagnosisResult")?.textContent.trim(),
    urgencyText: document.getElementById("urgencyResult")?.textContent.trim(),
    fullReportRaw: document.getElementById("fullReport")?.innerText,
  }));
  console.log("diagnosisText:", info.diagnosisText);
  console.log("urgencyText:", info.urgencyText);
  console.log("--- FULL REPORT (first 3000 chars) ---");
  console.log(info.fullReportRaw?.slice(0, 3000));
  await browser.close();
})();
