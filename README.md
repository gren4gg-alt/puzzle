# Broshere

Static browser tools, games, and practical guides for https://broshere.com. No build step is required.

## Structure

- `index.html`: static home/tool directory.
- `puzzle-exchange.html`, `exam-photo-resizer.html`, `media-compressor.html`: tools, instructions, and troubleshooting.
- `games/gameindex.html` lists every game. New games use one self-contained HTML file each, starting with `games/water-sort-puzzle.html`. The optional image in `assets/reef-sort.jpg` appears in the directory and link previews. Reef Sort can run without it.
- `guides/`: ten detailed guides and their library page.
- `assets/editorial.css`: shared navigation, footer, and reading styles.
- `about.html`, `contact.html`, `privacy.html`, `terms.html`: site information.
- `sitemap.xml`, `robots.txt` and `ads.txt` cover discovery and publisher verification.

`model-workbench.html` is the integrated 3D compression and conversion tool. Its generated sample, on-page instructions, and detailed guide help visitors compare formats, textures, geometry, and export limits. It is linked from the home page and included in validation and the sitemap.

## Local preview and checks

Serve this folder with `python -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765/. Some pages fetch libraries, styles, or fonts externally; file processing runs in the browser.

With current Node.js:

```sh
node --experimental-vm-modules scripts/check-site.mjs
node scripts/check-cozy-levels.mjs
node scripts/check-reef-levels.mjs
```

These checks cover links, metadata, script syntax, sitemap targets, all 50 Cozy Fit solutions and all 40 Reef Sort boards. Check play, restart, responsive controls and saving in a browser as well.

## Editing content

For each daily release, check the date in India against the `data-release` attributes in the Game Hub. Replace the latest game card on the home page and add one permanent card at the top of the Game Hub. Keep earlier games available. Update counts, link to the new game's instructions from the guide directory and include a playable example. Add the canonical URL once to the sitemap. Change lastmod only for pages that actually changed.

## Photo Puzzle Exchange

Create mode scrambles a photo into a PNG; Solve reads its embedded grid and piece order and creates a draggable board. The key is appended after the PNG end marker, with a pixel-strip fallback. This is puzzle metadata, not encryption. Share the original download as a file/document: resizing, screenshots, and photo recompression can destroy the key. A completed image download is an ordinary picture, not a new playable puzzle. Downloads are direct, with no ad timer or gate.

## Publishing

The site owner uploads to GitHub manually. Keep daily work local. Include changed public pages, their assets, and the sitemap. Development scripts and documentation are only for the repository.

## Game advertising

Leave live advertising off pending the owner's confirmation. Keep Auto ads off and keep ad loaders out of the home page, tools, menus, guides, and policy pages. Publisher verification tags and ads.txt do not load ads. Cozy Fit ads remain disabled.

Reef Sort stores its settings in the inline `ads` object. After approval and consent setup, verify the publisher ID and set `enabled` to true. Set `h5Approved` to true only after H5 Games Ads is approved. For a banner, set `bannerSlot` to the numeric `data-ad-slot` from an AdSense display unit supporting 320 × 50. Leave it empty to omit banners. The game loads the ad script only on broshere.com after interaction.

The optional ad in Help grants an extra bottle for the current attempt only after a completed view. Hints and undo stay free. Interstitials are eligible when continuing after every third level, with a three-minute cooldown after a full-screen ad. A banner requires space outside the controls and disappears on menus. Test skipped, unavailable and completed ads with mock responses before enabling live traffic.

Read [ADSENSE-READINESS.md](ADSENSE-READINESS.md) for the work completed, testing limits, official references, and live checks. These local changes have not been deployed or submitted to Google.
