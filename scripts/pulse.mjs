// Add the edition to its public archive first. Run node scripts/pulse.mjs [--check].
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const updates = new Map();
const tag = /<p class="pulse-tag">([\s\S]*?)<\/p>/;
const time = /<time datetime="(\d{4}-\d{2}-\d{2})">[^<]+<\/time>/;

function sources(body) {
  if (/<h2[^>]*>(Scientific references|Sources)<\/h2>/.test(body)) return '';
  const links = new Map();
  for (const [, href, text] of body.matchAll(/<a [^>]*href="(https?:[^"]+)"[^>]*>(.*?)<\/a>/gs)) {
    const url = new URL(href);
    const origin = url.hostname === 'arxiv.org' ? 'arXiv ' + url.pathname.split('/').pop() : url.hostname.replace(/^www\./, '');
    links.set(href, `<li><a href="${href}">${origin} · ${text.replace(/\.$/, '')}</a></li>`);
  }
  if (!links.size) throw Error('Add supporting sources before generating the edition');
  return `<h2>Sources</h2>
<ol class="reference-list">
${[...links.values()].join('\n')}
</ol>
`;
}

function edition(card, series) {
  const href = card.match(/<h3><a href="([^"]+)"/)?.[1];
  if (!href?.startsWith('/' + series + '/') || !/^\/[\w-]+\/[\w-]+\/$/.test(href)) throw Error('Invalid edition link ' + href);
  const path = href.slice(1) + 'index.html';
  const html = read(path);
  const article = html.match(/<article class="pulse-article[^"]*"[^>]*>[\s\S]*?<\/article>/)?.[0];
  const metadata = article?.match(tag)?.[1];
  const date = metadata?.match(time)?.[1];
  if (!date || !href.includes('/' + date) || card.match(time)?.[1] !== date) throw Error('Check date in ' + path);
  const cover = article.match(/<img [^>]*src="([^"]+)"/)?.[1];
  if (!cover || !card.includes(`src="${cover}"`) || !existsSync(new URL(cover.slice(1), root)) ||
      /<img\b(?![^>]*alt="[^"]+")[^>]*>/.test(article)) throw Error('Check illustration in ' + path);
  const category = metadata.split('</time>')[1].replace(/^\s*·\s*/, '').trim()
    .replace('Adaptive Routing', 'Adaptive routing').replace('Decode Hardware', 'Decode hardware')
    .replace('Agent Scheduling', 'Agent scheduling') || 'Multi-omics';
  const formatted = new Date(date).toLocaleDateString('en-GB', {dateStyle:'long', timeZone:'UTC'});
  const label = `<time datetime="${date}">${formatted}</time> · ${category}`;
  return {href, path, html, article, date, label};
}

function render(issue, previous, next, series, name) {
  const body = issue.article
    .replace(/<!-- pulse:endmatter -->[\s\S]*?<\/article>/, '</article>')
    .replace(/<p class="pulse-byline">.*?<\/p>\s*/, '')
    .replace(tag, `<p class="pulse-tag">${name} · ${issue.label}</p>`)
    .replace('</article>', '').trimEnd();
  const prose = body.split('</h1>')[1].split(/<h2[^>]*>(?:Scientific references|Sources)<\/h2>/)[0];
  const words = prose.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  const editorialTime = body.match(/^<article [^>]*data-reading-minutes="([1-9]\d*)"/);
  const minutes = editorialTime ? Number(editorialTime[1]) : Math.max(1, Math.ceil(words / 200));
  const readingTime = `<p class="pulse-byline">${minutes} min read</p>`;
  const links = [
    previous && `<a rel="prev" href="${previous.href}">← Previous edition</a>`,
    `<a href="/${series}/#archive">${name} archive</a>`,
    next && `<a rel="next" href="${next.href}">Next edition →</a>`
  ].filter(Boolean);
  const content = body.replace(/<\/h1>\s*/, `</h1>\n${readingTime}\n`);
  return `${content}
<!-- pulse:endmatter -->
${sources(body)}<nav class="pulse-editions" aria-label="Edition navigation">
${links.join('\n')}
</nav>
</article>`;
}

for (const [series, name] of [['token-cost-pulse','Token Cost Pulse'], ['omics-pulse','Omics Pulse']]) {
  const path = series + '/index.html';
  const html = read(path);
  const pattern = /<article class="pulse-card[^"]*">[\s\S]*?<\/article>/g;
  const issues = [...html.matchAll(pattern)].map(([card]) => edition(card, series));
  if (!issues.length) throw Error('Empty archive ' + path);
  if (new Set(issues.map(issue => issue.href)).size !== issues.length) throw Error('Duplicate edition in ' + path);
  for (const [i, issue] of issues.entries()) {
    // Co-dated companion editions retain their explicit archive order.
    if (i && issue.date > issues[i-1].date) throw Error('Order newest first in ' + path);
    const article = render(issue, issues[i+1], issues[i-1], series, name);
    if (article !== issue.article) updates.set(issue.path, issue.html.replace(issue.article, () => article));
  }
  let index = 0;
  let month = 0;
  const archive = html.replace('<h2>Edition archive</h2>', '<h2 id="archive">Edition archive</h2>')
    .replace(pattern, card => {
      const label = (index === 0 ? 'Latest edition · ' : '') + issues[index++].label;
      return card.replace(tag, `<p class="pulse-tag">${label}</p>`);
    })
    .replace(/<details class="pulse-month"[^>]*>[\s\S]*?<\/details>/g, block => {
      const cards = block.match(pattern);
      const title = block.match(/<summary><span>([^<]+)/)[1];
      for (const card of cards) {
        const date = new Date(card.match(time)[1]);
        if (date.toLocaleDateString('en-GB', {month:'long', year:'numeric', timeZone:'UTC'}) !== title) throw Error('Check ' + title);
      }
      return block.replace(/^<details[^>]*>/, `<details class="pulse-month"${month++ ? '' : ' open'}>`)
        .replace(/<span class="pulse-month-count">[^<]+/, `<span class="pulse-month-count">${cards.length} edition${cards.length === 1 ? '' : 's'}`);
    });
  if (archive !== html) updates.set(path, archive);
  console.log(name, issues.length, 'editions');
}
for (const [path, html] of updates) {
  if (process.argv.includes('--check')) {
    console.error('Out of date:', path);
    process.exitCode = 1;
  } else writeFileSync(new URL(path, root), html);
}

await import("./homepage.mjs");
await import("./sitemap.mjs");
