/*
 * services/pdf.service.js — PDF rendering via a shared headless Chromium.
 *
 * Owns a single Puppeteer browser instance reused across requests and renders
 * a resume record/payload to a PDF Buffer.
 */
const puppeteer = require("puppeteer-core");
const { generateHtml, TEMPLATES } = require("./resumeTemplate");

const CHROME_PATH = process.env.PUPPETEER_EXECUTABLE_PATH || "/usr/bin/chromium";

let browserPromise = null;
function getBrowser() {
  if (!browserPromise) {
    browserPromise = puppeteer
      .launch({
        headless: true,
        executablePath: CHROME_PATH,
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
      })
      .catch((err) => {
        browserPromise = null;
        throw err;
      });
  }
  return browserPromise;
}

async function renderPdf(data) {
  const template = TEMPLATES.has(data && data.template) ? data.template : "in_modern";
  const html = generateHtml(template, data || {});
  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    await page.setContent(html, { waitUntil: "networkidle0" });
    // Puppeteer v23+ returns a Uint8Array; wrap so Express sends raw bytes.
    return Buffer.from(
      await page.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true })
    );
  } finally {
    await page.close().catch(() => {});
  }
}

function pdfFilename(data) {
  const name = ((data && data.name) || "Resume").trim() || "Resume";
  return name.replace(/\s+/g, "_") + "_Resume.pdf";
}

async function closeBrowser() {
  if (browserPromise) {
    try {
      const b = await browserPromise;
      await b.close();
    } catch (_) { /* ignore */ }
  }
}

module.exports = { renderPdf, pdfFilename, closeBrowser, TEMPLATES };
