import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const origin = "https://biotechvision.co.uk";
const namespace = "http://www.sitemaps.org/schemas/sitemap/0.9";
const check = process.argv.includes("--check");

function htmlFiles(directory = "") {
  const url = new URL(directory, root);
  return readdirSync(url, { withFileTypes: true }).flatMap(entry => {
    if (entry.isFile() && entry.name.endsWith(".html")) {
      return [directory + entry.name];
    }
    if (directory && entry.isDirectory()) {
      return htmlFiles(directory + entry.name + "/");
    }
    return [];
  });
}

function writeXml(file, container, entry, urls) {
  const items = urls.map(url => `  <${entry}><loc>${url.replaceAll("&", "&amp;")}</loc></${entry}>`);
  const content = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${container} xmlns="${namespace}">`,
    ...items,
    `</${container}>`,
    "",
  ].join("\n");
  const path = new URL(file, root);
  if (existsSync(path) && readFileSync(path, "utf8") === content) return;
  if (check) {
    console.error("Out of date:", file);
    process.exitCode = 1;
  } else {
    writeFileSync(path, content);
  }
}

const files = [
  ...htmlFiles(),
  ...["el-nino/", "omics-pulse/", "token-cost-pulse/"].flatMap(htmlFiles),
];

const urls = files.filter(file => file !== "404.html").map(file => {
  const path = file.replace(/(^|\/)index\.html$/, "$1");
  const expected = origin + "/" + path.split("/").map(encodeURIComponent).join("/");
  const html = readFileSync(new URL(file, root), "utf8");
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0] ?? "";
  const canonicals = [...head.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
  if (canonicals.length !== 1 || canonicals[0][1] !== expected) {
    throw Error(`Expected canonical ${expected} in ${file}`);
  }
  // Preserve an explicit indexing exclusion when adding new public HTML files.
  if (head.match(/<meta\s+name="(?:robots|googlebot)"\s+content="[^"]*\b(?:noindex|none)\b/i)) return null;
  return expected;
}).filter(Boolean);

// This linked project publishes a self-canonical landing page on the same host.
urls.push(origin + "/Metabolomics--Practical--Guide/");
if (new Set(urls).size !== urls.length) throw Error("Duplicate main sitemap URL");

writeXml("sitemap-main.xml", "urlset", "url", urls.sort());
writeXml("sitemap.xml", "sitemapindex", "sitemap", [
  "/sitemap-main.xml",
  "/reports/sitemap.xml",
  "/research/sitemap.xml",
].map(path => origin + path));
