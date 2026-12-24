/**
 * Build-time image variants for GitHub Pages.
 * Reads every photo in public/ (including dashboard uploads in public/products)
 * and writes resized WebP files to public/_img. Originals stay untouched so the
 * admin dashboard can keep uploading to public/products.
 */
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("public");
const OUT = path.join(ROOT, "_img");
const WIDTHS = [400, 800, 1200];
const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const SKIP_DIRS = new Set(["_img"]);

async function walk(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      await walk(full, files);
    } else if (EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

async function needsRewrite(srcStat, dest) {
  try {
    const destStat = await stat(dest);
    return destStat.mtimeMs < srcStat.mtimeMs;
  } catch {
    return true;
  }
}

async function optimizeOne(file) {
  const rel = path.relative(ROOT, file).replaceAll("\\", "/");
  const parsed = path.parse(rel);
  const srcStat = await stat(file);
  const image = sharp(file, { failOn: "none", animated: false }).rotate();
  const meta = await image.metadata();
  const srcWidth = meta.width || 1200;
  let written = 0;

  for (const width of WIDTHS) {
    const target = Math.min(width, srcWidth);
    const dest = path.join(OUT, parsed.dir, `${parsed.name}-${width}.webp`);
    await mkdir(path.dirname(dest), { recursive: true });
    if (!(await needsRewrite(srcStat, dest))) continue;
    await image
      .clone()
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: width <= 400 ? 72 : 76, effort: 4 })
      .toFile(dest);
    written += 1;
  }
  return written;
}

async function mapPool(items, limit, worker) {
  let index = 0;
  const counts = [];
  async function run() {
    while (index < items.length) {
      const current = items[index++];
      counts.push(await worker(current));
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return counts.reduce((sum, value) => sum + value, 0);
}

const files = await walk(ROOT);
const written = await mapPool(files, 6, optimizeOne);
await mkdir(OUT, { recursive: true });
await writeFile(
  path.join(OUT, "README.txt"),
  "Generated at build time. Do not edit. Dashboard originals stay in public/products and public/images.\n",
);
console.log(`Optimized ${files.length} images into public/_img (${written} variants written).`);
