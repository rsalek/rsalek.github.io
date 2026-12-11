GitHub Pages user site for biotechvision.co.uk, with project sites served under /reports/, /research/ and other repository paths.

Run `node scripts/sync-navigation.mjs` after adding a Pulse edition or changing the primary navigation. The script updates the static headers and breadcrumbs so navigation stays available without JavaScript. Use `--check` to detect drift without writing files.

To update the two library landing pages at the same time, pass `--reports /path/to/reports --research /path/to/research`. The library builders retain the generated headers and the library-specific links.
