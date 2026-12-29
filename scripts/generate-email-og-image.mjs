/**
 * Render a 1200x630 share image for an online email page.
 * Run: node scripts/generate-email-og-image.mjs kids-sale-still-on
 */
import { mkdirSync, unlinkSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2] || "kids-sale-still-on";
const cardPath = resolve(root, "scripts/email-og", `${slug}.html`);
const outDir = resolve(root, "public/images/emails");
const pngPath = resolve(outDir, `${slug}-og.png`);
const jpgPath = resolve(outDir, `${slug}-og.jpg`);

mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({
  headless: true,
  args: ["--no-sandbox", "--allow-file-access-from-files"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(cardPath).href, { waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: pngPath, type: "png" });
} finally {
  await browser.close();
}

const image = sharp(pngPath);
const meta = await image.metadata();
if (meta.width !== 1200 || meta.height !== 630) {
  throw new Error(`Share image must be 1200x630, got ${meta.width}x${meta.height}`);
}

await sharp(pngPath).jpeg({ quality: 86, mozjpeg: true }).toFile(jpgPath);
unlinkSync(pngPath);
const jpg = await sharp(jpgPath).metadata();
const bytes = (await sharp(jpgPath).toBuffer()).length;
if (bytes > 300 * 1024) {
  throw new Error(`Share image is ${bytes} bytes, over the 300KB limit`);
}
console.log(`Wrote ${jpgPath} (${jpg.width}x${jpg.height}, ${bytes} bytes)`);
