import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const links = [
  ["/", "Home"],
  ["/about.html", "About"],
  ["/services.html", "Services"],
  ["/reports/", "Reports"],
  ["/research/", "Research"],
  ["/token-cost-pulse/", "Token Cost Pulse"],
  ["/omics-pulse/", "Omics Pulse"],
  ["/el-nino/", "El Niño"],
  ["/contact.html", "Contact"],
];
const primaryLinks = [
  ...links.filter(([href]) => !["/about.html", "/el-nino/", "/contact.html"].includes(href)),
  ...links.filter(([href]) => ["/about.html", "/contact.html"].includes(href)),
];
const assets = '  <link rel="stylesheet" href="/assets/navigation.css">\n  <script src="/assets/navigation.js" defer></script>\n';
const headerPattern = /  <header class="(?:site-header|bv-header)">[\s\S]*?  <\/header>/;
const breadcrumbPattern = /\n    <nav class="bv-breadcrumb" aria-label="Breadcrumb">[\s\S]*?<\/nav>/;
const backPattern = /\n<p><a href="\/(?:token-cost-pulse|omics-pulse)\/">← (?:Token Cost Pulse|Omics Pulse)<\/a><\/p>/;

function header(route, section) {
  const anchors = primaryLinks.map(([href, label]) => {
    const current = href === route ? ' aria-current="page"' : href === section ? ' aria-current="location"' : "";
    return `        <a href="${href}"${current}>${label}</a>`;
  }).join("\n");
  return `  <header class="bv-header">
    <div class="bv-header-inner">
      <a class="bv-wordmark" href="/">Biotech<span>Vision</span></a>
      <button type="button" class="bv-menu" aria-controls="bv-primary" aria-expanded="false" hidden>Menu</button>
      <nav class="bv-primary" id="bv-primary" aria-label="Primary">
${anchors}
      </nav>
    </div>
  </header>`;
}

function breadcrumb(route, section) {
  if (route === "/") return "";
  if (route === "/Metabolomics--Practical--Guide/") {
    return '\n    <nav class="bv-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/about.html">About</a></li><li><a href="/about.html#selected-publication">Selected publications</a></li><li aria-current="page">Metabolomics practical guide</li></ol></nav>';
  }
  const label = links.find(([href]) => href === (section || route))?.[1]
    ?? (route === "/privacy.html" ? "Privacy" : "Page not found");
  const items = ['<li><a href="/">Home</a></li>'];
  if (section) items.push(`<li><a href="${section}">${label}</a></li>`);
  items.push(`<li aria-current="page">${section ? "Edition" : label}</li>`);
  return `\n    <nav class="bv-breadcrumb" aria-label="Breadcrumb"><ol>${items.join("")}</ol></nav>`;
}

function sync(file, route, library = false) {
  const original = readFileSync(file, "utf8");
  const section = route === "/Metabolomics--Practical--Guide/" ? "/about.html"
    : links.find(([href]) => href.endsWith("-pulse/") && route !== href && route.startsWith(href))?.[0];
  let html = original.replace(assets, "").replace("</head>", assets + "</head>");
  if (headerPattern.test(html)) html = html.replace(headerPattern, header(route, section));
  else if (library) html = html.replace('  <header class="library-nav">', header(route, section) + '\n  <div class="library-nav">')
    .replace(/(  <div class="library-nav">[\s\S]*?)  <\/header>/, "$1  </div>")
    .replace(/^      <a class="library-wordmark".*\r?\n/m, "");
  else throw new Error(`Missing header in ${file}`);
  html = html.replace(breadcrumbPattern, "").replace(backPattern, "")
    .replace(/<main\b[^>]*>/, (main) => main + breadcrumb(route, section));
  const footer = `<footer class="bv-footer">
    <div><strong>© 2026 BiotechVision</strong><a href="mailto:hello@biotechvision.co.uk">hello@biotechvision.co.uk</a></div>
    <nav aria-label="Footer">${links.slice(3).map(([url, text]) => `<a href="${url}">${text}</a>`).join("")}<a href="/privacy.html#analytics">Privacy and analytics</a></nav>
  </footer>`;
  html = html.replace(/<footer class="(?:site-footer|library-footer|bv-footer)">[\s\S]*?<\/footer>/, footer);
  if (!html.includes(footer)) throw new Error("Missing footer in " + file);
  if (html === original) return;
  if (process.argv.includes("--check")) {
    console.error(`Navigation needs updating in ${file}`);
    process.exitCode = 1;
  } else writeFileSync(file, html);
}

for (const entry of readdirSync(root, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith(".html")) {
    sync(join(root, entry.name), entry.name === "index.html" ? "/" : `/${entry.name}`);
  }
}
for (const series of ["token-cost-pulse", "omics-pulse", "el-nino"]) {
  sync(join(root, series, "index.html"), `/${series}/`);
  for (const entry of readdirSync(join(root, series), { withFileTypes: true })) {
    if (entry.isDirectory() && /^\d{4}-\d{2}-\d{2}-/.test(entry.name)) {
      sync(join(root, series, entry.name, "index.html"), `/${series}/${entry.name}/`);
    }
  }
}
const book = process.argv.indexOf("--book");
if (book !== -1) sync(resolve(process.argv[book + 1], "index.html"), "/Metabolomics--Practical--Guide/");
for (const library of ["reports", "research"]) {
  const flag = process.argv.indexOf(`--${library}`);
  if (flag !== -1) sync(resolve(process.argv[flag + 1], "index.html"), `/${library}/`, true);
}
