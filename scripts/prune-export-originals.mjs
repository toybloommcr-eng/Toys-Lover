/**
 * The live site serves /_img WebP variants. Original uploads stay in git for the
 * dashboard, but they do not need to ship in the Pages export once variants exist.
 */
import { readdir, unlink, access } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("out");
const EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const KEEP_DIRS = new Set(["_img", "_next"]);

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
      if (KEEP_DIRS.has(entry.name)) continue;
      await walk(full, files);
    } else if (EXTS.has(path.extname(entry.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

const files = await walk(ROOT);
let removed = 0;
for (const file of files) {
  const rel = path.relative(ROOT, file).replaceAll("\\", "/");
  if (!rel.startsWith("products/") && !rel.startsWith("images/")) continue;
  const parsed = path.parse(rel);
  const variant = path.join(ROOT, "_img", parsed.dir, `${parsed.name}-800.webp`);
  if (await exists(variant)) {
    await unlink(file);
    removed += 1;
  }
}
console.log(`Removed ${removed} original export images that already have WebP variants.`);
