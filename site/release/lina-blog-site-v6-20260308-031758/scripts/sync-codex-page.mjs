import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const siteRoot = process.cwd();
const contentFile = path.join(siteRoot, "content", "pages", "home.json");

if (!fs.existsSync(contentFile)) {
  throw new Error(`Missing Tina content file: ${contentFile}`);
}

const raw = fs.readFileSync(contentFile, "utf8");
const page = JSON.parse(raw);

if (!page.version || !page.html) {
  throw new Error("content/pages/home.json must include both `version` and `html`.");
}

const version = String(page.version).trim();
if (!/^v\d+$/i.test(version)) {
  throw new Error(`Invalid version value "${version}". Expected format like v6.`);
}

const versionFile = path.join(siteRoot, `index-codex.${version}.html`);
const pointerFile = path.join(siteRoot, "index-codex.html");
const html = String(page.html);

if (!html.includes("<html")) {
  throw new Error("The `html` field does not look like a full HTML document.");
}

fs.writeFileSync(versionFile, html, "utf8");
fs.writeFileSync(pointerFile, html, "utf8");

console.log(`Synced Tina content to ${path.basename(versionFile)} and index-codex.html`);
