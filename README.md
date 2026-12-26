GitHub Pages user site for biotechvision.co.uk, with project sites served under /reports/, /research/ and other repository paths.

Run `node scripts/sync-navigation.mjs` after adding a Pulse edition or changing the primary navigation. The script updates the static headers and breadcrumbs so navigation stays available without JavaScript. Use `--check` to detect drift without writing files.

To update the two library landing pages at the same time, pass `--reports /path/to/reports --research /path/to/research`. The library builders retain the generated headers and the library-specific links.

For a complete update with sibling checkouts, run the following from this repository. Use only published or approved editions in the public directories. The El Niño archive reads dated monitor filenames from research and reports/docs. The homepage takes the latest entry from each archive.

```sh
node scripts/pulse.mjs
node scripts/sync-navigation.mjs --book ../book --reports ../reports --research ../research
node scripts/series.mjs ../research ../reports
(cd ../research && sh scripts/build-research.sh)
(cd ../reports && npm run build:library)
node scripts/pulse.mjs --check
node scripts/series.mjs ../research ../reports --check
node scripts/sync-navigation.mjs --book ../book --reports ../reports --research ../research --check
```

Review changes in all affected repositories together. The series script writes the same dated link list in both libraries for previous and next edition links.

The Pulse script also refreshes the homepage’s latest cards from the published series archives and the main sitemap. To refresh only those cards, run `node scripts/homepage.mjs`; use `--check` to detect stale homepage content without changing any articles. For standalone page changes, run `node scripts/sitemap.mjs` and commit the generated XML. Run `node scripts/sitemap.mjs --check` to verify it.

The root sitemap is an index for the main site and the separately published Reports and Research sitemaps. The two project sitemaps should be live before publishing the index.
