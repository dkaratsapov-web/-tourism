#!/usr/bin/env node
/**
 * Рендер 14-страничного альбомного PDF брендбука Fashion Tours (297×210 мм)
 * и съём проверочных контакт-листов всех 14 страниц через headless Chromium.
 */
import http from "http";
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { chromium } = require("/home/agywork/projects/-tourism/.venv/lib/python3.12/site-packages/playwright/driver/package");

const REPO_ROOT = "/home/agywork/projects/-tourism";
const PDF_PATH = path.join(REPO_ROOT, "docs/brandbook/Fashion-Tours-Brandbook.pdf");
const QA_DIR = "/home/agywork/.gemini/antigravity/brain/625d0e8b-f910-460a-b86d-f577df903e7c/scratch/qa-brandbook";
const IMG_CACHE_DIR = "/tmp/ft-brandbook-pdf-img-cache";
const PYTHON_BIN = path.join(REPO_ROOT, ".venv/bin/python");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

/**
 * Chromium встраивает .webp в PDF как несжатый FlateDecode-растр (18+ МБ),
 * тогда как .jpg встраивается нативно (DCTDecode) — итоговый PDF весит ~2-3 МБ
 * при 100% векторном тексте и высокой чёткости фото.
 */
function convertWebpForPdf(absPath) {
  fs.mkdirSync(IMG_CACHE_DIR, { recursive: true });
  const isAlpha = path.basename(absPath).includes("alpha");
  const safeName = absPath.replace(/[^a-zA-Z0-9._-]/g, "_");
  const outExt = isAlpha ? ".png" : ".jpg";
  const outPath = path.join(IMG_CACHE_DIR, safeName + outExt);
  if (!fs.existsSync(outPath)) {
    const pyCode = isAlpha
      ? `
from PIL import Image
im = Image.open(r"${absPath}").convert("RGBA")
im.thumbnail((1000, 1000), Image.Resampling.LANCZOS)
im.save(r"${outPath}", "PNG", optimize=True)
`
      : `
from PIL import Image
im = Image.open(r"${absPath}").convert("RGB")
im.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
im.save(r"${outPath}", "JPEG", quality=86, optimize=True, progressive=False)
`;
    execFileSync(PYTHON_BIN, ["-c", pyCode]);
  }
  return { filePath: outPath, contentType: isAlpha ? "image/png" : "image/jpeg" };
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const u = decodeURIComponent((req.url || "/").split("?")[0]);
      const fp = path.join(REPO_ROOT, u);
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(fp).toLowerCase();
      if (ext === ".webp") {
        const converted = convertWebpForPdf(fp);
        res.writeHead(200, { "Content-Type": converted.contentType });
        fs.createReadStream(converted.filePath).pipe(res);
        return;
      }
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  fs.mkdirSync(QA_DIR, { recursive: true });
  const { server, port } = await startServer();
  const url = `http://127.0.0.1:${port}/docs/brandbook/fashion-tours-brandbook.html`;
  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 990 }, deviceScaleFactor: 2 });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    // Check all images loaded cleanly
    const imgStatus = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return {
        total: imgs.length,
        broken: imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute("src")),
      };
    });
    console.log("Images check:", imgStatus);

    // Check each spread for vertical overflow
    const spreads = await page.locator(".spread").all();
    console.log("Total spreads:", spreads.length);
    for (let i = 0; i < spreads.length; i++) {
      const ov = await spreads[i].evaluate((el) => ({
        scrollH: el.scrollHeight,
        clientH: el.clientHeight,
        diff: el.scrollHeight - el.clientHeight,
      }));
      if (ov.diff > 2) {
        console.log(`WARNING: Spread ${i + 1} vertical overflow: +${ov.diff}px`);
      }
      await spreads[i].screenshot({
        path: path.join(QA_DIR, `page_${String(i + 1).padStart(2, "0")}.jpg`),
        type: "jpeg",
        quality: 90,
      });
    }

    // Generate print-ready A4 landscape PDF
    await page.emulateMedia({ media: "print" });
    await page.pdf({
      path: PDF_PATH,
      width: "297mm",
      height: "210mm",
      printBackground: true,
      margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
    });

    const stat = fs.statSync(PDF_PATH);
    console.log(`Saved PDF: ${PDF_PATH} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
