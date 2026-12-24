/**
 * Ping IndexNow (Bing and partners) with every sitemap URL after a Pages deploy.
 * Usage: node scripts/submit-indexnow.mjs
 */
import { readdir, readFile } from "node:fs/promises";

const HOST = "toybloom.co.uk";
const SITE = `https://${HOST}`;

async function findKey() {
  const files = await readdir("public");
  for (const file of files) {
    if (!file.endsWith(".txt") || file === "llms.txt" || file === "robots.txt") continue;
    const key = file.slice(0, -4);
    const body = (await readFile(`public/${file}`, "utf8")).trim();
    if (body === key && /^[a-zA-Z0-9-]{8,128}$/.test(key)) return key;
  }
  throw new Error("IndexNow key file not found in public/");
}

async function waitForKey(key) {
  const url = `${SITE}/${key}.txt`;
  for (let attempt = 1; attempt <= 12; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: "follow" });
      const text = (await response.text()).trim();
      if (response.ok && text === key) return;
    } catch {
      // Pages can take a few seconds after deploy.
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(`IndexNow key file did not become available at ${url}`);
}

async function sitemapUrls() {
  const response = await fetch(`${SITE}/sitemap.xml`, { redirect: "follow" });
  if (!response.ok) throw new Error(`Could not fetch sitemap: ${response.status}`);
  const xml = await response.text();
  return [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map((match) => match[1].trim());
}

const key = await findKey();
await waitForKey(key);
const urlList = await sitemapUrls();
if (!urlList.length) throw new Error("Sitemap contained no URLs");

const payload = {
  host: HOST,
  key,
  keyLocation: `${SITE}/${key}.txt`,
  urlList,
};

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

const body = await response.text();
console.log(`IndexNow ${response.status} for ${urlList.length} URLs`);
if (body) console.log(body);
if (![200, 202].includes(response.status)) {
  throw new Error(`IndexNow submission failed with HTTP ${response.status}`);
}
