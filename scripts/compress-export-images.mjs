/**
 * After next build, shrink leftover original photos inside out/ so Open Graph,
 * JSON-LD, and any missed <img> still avoid 800 KB dashboard uploads.
 * public/ originals are not modified.
 */
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve("out");
const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const SKIP_DIRS = new Set(["_img", "_next"]);
const MAX_WIDTH = 1200;

async function walk(dir, files = []) {
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return files;
  }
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

async function compress(file) {
  const before = (await stat(file)).size;
  const ext = path.extname(file).toLowerCase();
  const image = sharp(file, { failOn: "none", animated: false }).rotate();
  const meta = await image.metadata();
  const width = meta.width || MAX_WIDTH;
  let pipeline = image.resize({
    width: Math.min(width, MAX_WIDTH),
    withoutEnlargement: true,
  });
  const tmp = `${file}.tmp`;
  if (ext === ".png") {
    await pipeline.png({ compressionLevel: 9, palette: false }).toFile(tmp);
  } else if (ext === ".webp") {
    await pipeline.webp({ quality: 76, effort: 4 }).toFile(tmp);
  } else {
    await pipeline.jpeg({ quality: 76, progressive: true, mozjpeg: true }).toFile(tmp);
  }
  const after = (await stat(tmp)).size;
  if (after < before) {
    const { rename, unlink } = await import("node:fs/promises");
    await rename(tmp, file);
    return before - after;
  }
  const { unlink } = await import("node:fs/promises");
  await unlink(tmp);
  return 0;
}

async function mapPool(items, limit, worker) {
  let index = 0;
  let saved = 0;
  async function run() {
    while (index < items.length) {
      const current = items[index++];
      saved += await worker(current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return saved;
}

const files = await walk(ROOT);
const saved = await mapPool(files, 6, compress);
console.log(`Compressed ${files.length} export originals, saved ${(saved / 1024 / 1024).toFixed(1)} MiB.`);
