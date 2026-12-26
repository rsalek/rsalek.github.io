// Keep the homepage in sync with the three locally published series archives.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const series = [
  ['el-nino', 'El Niño Commodity Monitor'],
  ['token-cost-pulse', 'Token Cost Pulse'],
  ['omics-pulse', 'Omics Pulse']
];

const latest = series.map(([slug, name]) => {
  const card = read(slug + '/index.html').match(/<article class="pulse-card[^"]*">[\s\S]*?<\/article>/)?.[0];
  const date = card?.match(/<time datetime="(\d{4}-\d{2}-\d{2})"/)?.[1];
  const link = card?.match(/<h3><a href="([^"]+)">([\s\S]*?)<\/a><\/h3>/);
  if (!date || !link) throw Error('Cannot read latest published edition: ' + slug);
  const [, href, title] = link;
  return { name, date, href, title };
});

const cards = latest.sort((a,b) => b.date.localeCompare(a.date)).map(({name,date,href,title}) => {
  const formatted = new Date(date).toLocaleDateString('en-GB', {dateStyle:'long', timeZone:'UTC'});
  return `        <article><p>${name}</p><time datetime="${date}">${formatted}</time><h3><a href="${href}">${title}</a></h3></article>`;
}).join('\n');
const home = 'index.html';
const html = read(home);
const block = /<!-- latest:start -->[\s\S]*?<!-- latest:end -->/g;
if ([...html.matchAll(block)].length !== 1) throw Error('Expected exactly one homepage latest block');
const updated = html.replace(block, () => `<!-- latest:start -->\n${cards}\n      <!-- latest:end -->`);
if (updated !== html) {
  if (process.argv.includes('--check')) throw Error('Out of date: homepage latest editions');
  writeFileSync(new URL(home, root), updated);
}
