// Run with checked-out public research and reports repositories as arguments.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const site = fileURLToPath(new URL("../", import.meta.url));
const [research, reports] = process.argv.slice(2);
if (!research || !reports) throw Error("Usage: node scripts/series.mjs ../research ../reports [--check]");
const read = path => readFileSync(path, "utf8");
function save(path, content) {
  if (process.argv.includes("--check")) {
    if (read(path) !== content) throw Error("Out of date: " + path);
  } else writeFileSync(path, content);
}
const format = (date, day = true) => new Date(date).toLocaleDateString("en-GB", {
  day: day ? "numeric" : undefined, month: "long", year: "numeric", timeZone: "UTC"
});
const editions = [];
for (const [folder, prefix] of [[research, "/research/"], [join(reports,"docs"), "/reports/docs/"]]) {
  for (const file of readdirSync(folder)) {
    const date = file === "el-nino-commodities-2026.html" ? "2026-08-22"
      : file.match(/^el-nino-commodity-monitor-(\d{4}-\d{2}-\d{2})\.html$/)?.[1];
    if (!date) continue;
    const title = read(join(folder,file)).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)[1]
      .replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
    editions.push({date, title, href:prefix + file});
  }
}
editions.sort((a,b) => b.date.localeCompare(a.date));
const months = new Map();
for (const edition of editions) {
  const month = format(edition.date,false);
  if (!months.has(month)) months.set(month,[]);
  months.get(month).push(edition);
}
const catalogue = editions.map(({date,href}) => ({date,href}));
if (new Set(catalogue.map(item => item.date)).size !== editions.length) throw Error("Duplicate monitor date");
for (const repo of [research,reports]) save(join(repo,"scripts/el-nino.json"),JSON.stringify(catalogue,null,2)+"\n");
const archive = [...months].map(([month,items],i) => `<details class="pulse-month"${i ? "" : " open"}>
<summary><span>${month}</span><span class="pulse-month-count">${items.length} edition${items.length === 1 ? "" : "s"}</span></summary>
<div class="pulse-month-editions">
${items.map(item => `<article class="pulse-card">
<p class="pulse-tag">${item === editions[0] ? "Latest edition · " : ""}<time datetime="${item.date}">${format(item.date)}</time></p>
<h3><a href="${item.href}">${item.title}</a></h3>
</article>`).join("\n")}
</div>
</details>`).join("\n");
const series = "El Niño Commodity Monitor";
const template = read(join(site,"token-cost-pulse/index.html"));
const html = template.replace(/<title>.*?<\/title>/, `<title>${series} | BiotechVision</title>`)
  .replace(/<meta name="description".*?>/, '<meta name="description" content="Track El Niño forecasts, crop conditions and commodity supplies through dated, source-linked editions.">')
  .replace(/<link rel="canonical".*?>/, '<link rel="canonical" href="https://biotechvision.co.uk/el-nino/">')
  .replace(/<header class="bv-header">[\s\S]*?<\/header>/, template.match(/<header class="bv-header">[\s\S]*?<\/header>/)[0]
    .replace(' aria-current="page"', '').replace('href="/el-nino/"','href="/el-nino/" aria-current="page"'))
  .replace(/<li aria-current="page">Token Cost Pulse/, '<li aria-current="page">El Niño')
  .replace(/<div class="pulse-article">[\s\S]*?<\/main>/, `<div class="pulse-article">
<p class="pulse-tag">BiotechVision · Research series</p>
<h1>${series}</h1>
<p class="pulse-deck">How does a change in the Pacific reach the price of food?</p>
<p>Each edition follows the evidence from sea temperatures and rainfall to harvests, exports and stocks. Read the latest assessment or compare earlier forecasts with what happened next.</p>
<h2 id="archive">Edition archive</h2>
${archive}
<p>Each assessment reflects the information available on its date. For general information only. This series does not provide personal investment advice.</p>
</div>
  </main>`);
save(join(site,"el-nino/index.html"),html);
const latest = [{...editions[0],series}];
for (const [slug,name] of [["token-cost-pulse","Token Cost Pulse"],["omics-pulse","Omics Pulse"]]) {
  const card = read(join(site,slug,"index.html")).match(/<article class="pulse-card[\s\S]*?<\/article>/)[0];
  const [,href,title] = card.match(/<h3><a href="([^"]+)">([\s\S]*?)<\/a>/);
  latest.push({series:name,date:card.match(/datetime="([^"]+)"/)[1],href,title});
}
const cards = latest.sort((a,b) => b.date.localeCompare(a.date)).map(item =>
  `        <article><p>${item.series}</p><time datetime="${item.date}">${format(item.date)}</time><h3><a href="${item.href}">${item.title}</a></h3></article>`).join("\n");
const home = join(site,"index.html");
save(home,read(home).replace(/<!-- latest:start -->[\s\S]*?<!-- latest:end -->/, `<!-- latest:start -->\n${cards}\n      <!-- latest:end -->`));
console.log(editions.length, "El Niño editions in", months.size, "months");
