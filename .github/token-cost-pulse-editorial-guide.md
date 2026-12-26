# Token Cost Pulse: editorial and illustration guide

## Editorial recipe
- Lead with a question or concrete decision. Aim for 230–350 words of British-English article copy. Use **What changed**, **Why it matters**, and **What I’d measure**. End with one practical test for a scientific or technical workflow.
- Link the original paper, preprint, official release or price sheet beside each key claim. Verify dates, units, baseline and the comparison conditions. Distinguish vendor claims, independent findings and illustrative calculations. Don't equate list prices, throughput or a proof of concept with production savings.
- Use a calculator or chart only when it answers the opening question. Preserve the site's typography (Barlow), navigation and page layout. Draft first; publishing requires authorisation for that change.

## Illustration recipe
- Teach one idea in a single glance. Choose two aligned panels for a before/after comparison, or a left-to-right flow of at most three steps for a process. Keep shapes simple, labels short and focal points obvious. Make schematic quantities match the copy and label them as illustrative when they aren't measured.
- Default to the **Pulse Studio dark cover**, based on the [traffic-flow illustration](../token-cost-pulse/illustrations/pulse-studio-bottleneck.webp): a 2:1 dark-plum field, soft mauve outlines, warm ivory lettering and a single takeaway at the bottom. Use a readable serif inside the artwork; keep the site's Barlow type outside it. Use muted mauve for secondary paths or details, with directional arrows or shapes so colour is never the only cue. A restrained glow or tonal gradient can clarify the focal point. No stock photography or decorative clutter.
- Prefer accessible SVG for precise diagrams; use an optimised WebP for raster artwork. Choose a distinct visual metaphor for each article: branching paths for reuse, marked time slots for utilisation, aligned timelines for prefetch, a storage symbol for persistence or labelled stages for hardware. Don't force all issues into the same diagram.
- For palette comparisons, keep the composition, labels, tile counts and crop fixed; vary only colour. Check desktop and a narrow card (roughly 350–390 px), including contrast, cropping, label legibility and whether the diagram still makes sense. Use one asset for the article and its archive card. Write alt text that explains the mechanism, not the palette.
- Reference: [16 November: The Hidden Cost of AI Agents](../token-cost-pulse/2026-11-16-hidden-cost-of-ai-agents/index.html). The artwork reads “Move capacity to the bottleneck.” It shows queued requests heading into prompt processing and a return arrow reassigning GPU capacity towards it; it is not a measured throughput chart.

## Archive and release checks
- Group issues by original issue month with native HTML `details`/`summary`. Newest month and newest issues first. Only the latest month opens by default. Update the month count.
- Before hand-off, verify source links, image URLs, alt text, matching cover/card, desktop and narrow layouts, archive order/count and keyboard toggling. Run `node scripts/homepage.mjs --check` after generation so the newest published issue is also featured on the homepage. If an authorised change is published, repeat those checks on the live URLs and record the commit. Keep unrelated editions untouched.
