/**
 * Next.js emits image preloads from fetchPriority=high <img> tags, but the
 * static export can drop href. Restore href from the 800w srcset candidate.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("out");

async function walk(dir, files = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, files);
    else if (entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

function hrefFromSrcSet(srcSet) {
  const parts = srcSet.split(",").map((part) => part.trim());
  const preferred = parts.find((part) => part.includes(" 800w")) || parts[0];
  return preferred ? preferred.split(/\s+/)[0] : "";
}

let changed = 0;
for (const file of await walk(ROOT)) {
  const html = await readFile(file, "utf8");
  const next = html.replace(
    /<link rel="preload" as="image"(?![^>]*\shref=)([^>]*?)imageSrcSet="([^"]+)"([^>]*)\/>/g,
    (full, before, srcSet, after) => {
      const href = hrefFromSrcSet(srcSet);
      if (!href) return full;
      return `<link rel="preload" as="image" href="${href}"${before}imageSrcSet="${srcSet}"${after}/>`;
    },
  );
  if (next !== html) {
    await writeFile(file, next);
    changed += 1;
  }
}
console.log(`Restored image preload href on ${changed} HTML files.`);
