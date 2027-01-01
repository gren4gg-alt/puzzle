# Broshere

Static browser tools, games, and practical guides for https://broshere.com. No build step is required.

## Structure

- `index.html` features recent games, tools and one daily challenge. The challenge changes at midnight in India using the browser clock. It works independently of new releases.
- `puzzle-exchange.html`, `exam-photo-resizer.html` and `media-compressor.html` include the tools, instructions and troubleshooting.
- `games/gameindex.html` lists every game with local search and category filters. Each new game runs from a single HTML file. The separate 1280 × 720 JPEGs in `assets/` are used for the game library, search and link previews.
- [Bearbend Farm](games/bearbend-farm.html) is a single-file 3D farming game for WebGL 2. Choose **Plan my farm** to arrange the yard before the clock starts, or **Start farming** to begin on foot. Press M for Eagle View, B to build and E to interact. Four 14-day seasons repeat indefinitely. The game stores a farm and recovery copy under `broshere.bearbend.1` and `broshere.bearbend.1.bak`. Export from Pause before changing devices or switching from a local file to a website. The [design plan](BEARBEND-FARM-PLAN.md) includes longer-term goals.
  - **N** opens the 2 × 2 km valley map. Visit Cedar camp for timber, North mill for boards and Bridge market for sales. Tree stumps regrow after 14 days. The buildable land remains at the homestead.
  - **K** opens the quest board. Inspect a request, accept up to three at once, and track one on screen. Each morning brings a selection from 40 jobs, including eight fishing and pond requests. Every five completions earn $50 and three feed sets.
  - **Z** opens river fishing. Choose a lure and a river, or fish from a nearby bank. Tap Cast and Hook, then hold Reel and release when tension rises. Use Space or E on a keyboard. The journal tracks personal records for eight species.
  - Under **Fish → Fish ponds**, place a $110 pond, stock it from your basket or buy fry, feed daily and sleep. Top it up with 5 L in dry spells. A mature school yields three fish to sell or harvest. Each upgrade adds two school slots, up to seven.
  - **L** opens planting for 24 crops. **O** opens the orchard for apple, pear and plum trees. **T** lets you sleep until the next morning. Trees, crops and workshop jobs advance overnight.
  - **H** opens the herd. Build a shelter before buying pigs, goats, sheep or turkeys. **J** opens 26 workshop recipes, including wool rugs, goat cheese, plum tarts and compost products.
  - **X** starts a visit to Wolf Hollow. Use the bow for an optional hunt or protect the farm by whistling livestock inside with **C**. A sheepdog can guard the herd.
  - **Q** shows water storage, the well, upgrades and tanker orders. From Summer 4 through Summer 12, use stored water, free river trips, a purchased pipeline or deliveries. Farm time pauses in menus.
- [Underleaf](games/underleaf-ant-simulator.html) is a single-player Three.js ant simulator. A continuous surface world surrounds three underground layers. Players can hold Space or the shovel to dig, spend clay to build rooms and connect them with shafts. The game retains surface progress when loading earlier saves. Players leave scent trails, direct foragers, raise troops, rescue grubs, climb trees and lead sieges. See the [game plan and research](UNDERLEAF-PLAN.md) for progression, combat, environment art and playtest goals. The standalone game requires WebGL 2 and stores progress in `broshere.underleaf.1`. The guide is inside the HTML.
- [Mango Bay Kitchen](games/mango-bay-kitchen.html) is a 3D cooking game with 12 dishes, eight types of kitchen prep and three upgrades per tool. Complete three orders per shift or practice an unlocked recipe from the book. Day two adds a 90-second Lunch Rush. A three-star favorite earns a postcard from a regular. Six postcards unlock a sunset view and all 36 stars earn the Mango Crown. The game stores progress on the device and includes illustrations for browsers without WebGL 2. See the [cooking game design and balance notes](MANGO-BAY-KITCHEN.md).
- [The Last Hour](games/escape-room-the-last-hour.html), [Stormglass House](games/stormglass-house-escape.html) and [Last Orbit](games/last-orbit-space-station-escape.html) are self-contained Three.js adventures. They share controls and a local save format. On devices without WebGL 2 the same puzzles run in list view. Select **Escapes**, **3D games** or **Puzzles** to find them.
- Reef Crown, Coast Shift and Powder Break include Three.js r180, original audio, graphics and fonts. They require WebGL 2. Dune Runner uses the project's earlier Three.js version. [Game assets](GAME-ASSETS.md) documents sources and licenses.
- `guides/` includes detailed guides and a directory linking to instructions inside each game.
- `assets/editorial.css` and `assets/library.css` style the guides, home page and game library.
- `about.html`, `contact.html`, `privacy.html`, `terms.html` and `game-terms.html` provide site information.
- `sitemap.xml`, `robots.txt` and `ads.txt` cover discovery and publisher verification.

`model-workbench.html` is the integrated 3D compression and conversion tool. Its generated sample, on-page instructions, and detailed guide help visitors compare formats, textures, geometry, and export limits. It is linked from the home page and included in validation and the sitemap.

## Local preview and checks

Serve this folder with `python -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765/. Some pages fetch libraries, styles, or fonts externally; file processing runs in the browser.

Run the following checks with Node.js 22 or newer.

```sh
node --experimental-vm-modules scripts/check-site.mjs
node scripts/check-cozy-levels.mjs
node scripts/check-reef-levels.mjs
node scripts/check-arcade.mjs
node scripts/check-game-search.mjs
node scripts/check-game-ads.mjs
node scripts/check-audio-state.mjs
```

These checks cover links, metadata, script syntax, sitemap targets, all 50 Cozy Fit solutions and all 40 Reef Sort boards. The arcade check exercises the ten games added on December 27, 2026 directly from their HTML, including every puzzle level, golf hole, reef and vault combination. The audio check simulates delayed and reordered completions, rapid mute changes, failed starts and shutdown. Also check play, restart, responsive controls and saving in a browser.

For browser checks, use a separate folder with `playwright-core` installed and run the following scripts by absolute path from that folder. They use the installed Chrome browser by default. Set `CHROME_CHANNEL=msedge` to exercise the installed Edge browser. Only the local site files are routed to the browser. Ad tests use simulated callbacks.

- `scripts/check-game-library.mjs` covers daily picks, search, categories, guides and responsive layouts.
- `scripts/check-underleaf.mjs` uses Chrome or Edge with WebGL 2. It checks the first delivery with keyboard input, scent rewards, squad recovery, mobile touch, map markers, the environment textures and save recovery. A second, isolated page advances the simulation in fixed steps, supplies construction resources and places the scout near each destination. This exercises all upgrades, trees, rescues, caches, guardians and sieges without waiting for travel between locations. A separate run takes the first flag from a new colony, migrates a save without tunnel data and checks digging, both shafts, chamber upgrades, harvests and underground reloading.
- `scripts/check-mango-bay.mjs` checks touch and keyboard input, every recipe, payouts, saved cuts, all 21 upgrades, postcards, Lunch Rush, fallback graphics and simulated breaks.
- `scripts/check-3d-games.mjs` covers Reef Crown, Powder Break and Coast Shift, touch and keyboard input, pause, progression and ad handling.
- `scripts/check-escape-games.mjs` plays the finished escape files from start to finish. The test includes wrong answers, notes, hints, progress after a reload, endings and replay. Set `SIZE=touch` for portrait phones or `SIZE=compact` for landscape phones. Use `LIST=1` to test the fallback without WebGL. Optional arguments are `hour`, `house` and `orbit`.
- `scripts/check-escape-lifecycle.mjs` tests animated navigation, sound, pause, lost WebGL context, graphics resources after room changes and simulated ads.
- `scripts/check-audio-clips.mjs` decodes each packed recording at 44.1 and 48 kHz, checks cue boundaries and renders the looping parts without playing audio through speakers.
- `scripts/check-arcade-breaks.mjs` checks simulated transitions for Glowpond and the ten arcade games, including interrupted starts, timeouts and repeated callbacks.
- `scripts/check-classic-games.mjs` covers Word Fall, Ball Runner, Cozy Fit, Drift Hop and Dune Runner.
- `scripts/check-library-games.mjs` checks the remaining games including the 40 Glowpond boards, audio cues, compact layouts, input cancellation, and the Reef Sort and Skyline Lift ad lifecycle.

## Editing content

For each daily release, check the date in India against the `data-release` attributes in the Game Hub. Replace the latest game card on the home page and add one permanent card at the top of the Game Hub. Keep earlier games available. Update counts, link to the new game's instructions from the guide directory and include a playable example. Add a unique goal and image to `picks` in `index.html`. Check which entry the browser selects on the release date in India. Add the canonical URL once to the sitemap. Change lastmod only for pages that actually changed.

Set the hub card's `data-genre` to `puzzle`, `arcade`, `mind` (memory and words) or `runner` so it appears under the corresponding filter. Use `data-3d="true"` for a 3D game, `data-escape` with the matching save identifier for an escape game (for example `data-escape="hour"`) and `data-tags` for helpful search terms. The unfiltered list is available even when JavaScript is disabled.

Write an accurate title, description, canonical link, large preview settings, social tags and VideoGame structured data. Then run `node scripts/check-game-search.mjs --sync` to refresh the collection and the existing sitemap entries with game images. Review the changes and rerun the checks. The script does not add new page URLs, submit the sitemap or publish files.

## Photo Puzzle Exchange

Create mode scrambles a photo into a PNG; Solve reads its embedded grid and piece order and creates a draggable board. The key is appended after the PNG end marker, with a pixel-strip fallback. This is puzzle metadata, not encryption. Share the original download as a file/document: resizing, screenshots, and photo recompression can destroy the key. A completed image download is an ordinary picture, not a new playable puzzle. Downloads are direct, with no ad timer or gate.

## Publishing

The site owner uploads to GitHub manually. See the [upload guide](UPLOAD-GUIDE.md) for the current batch. Keep daily work local. Include changed public pages, their assets, and the sitemap. Development scripts and documentation are only for the repository.

## Game advertising

Bearbend Farm ships with its rewarded placement disabled and no ad SDK. The game pays the entire delivery receipt and awards free finish vouchers for co-op orders. An optional cosmetic offer would require an approved provider, consent handling, enabling both site and game settings, and tests with that provider.

Leave live advertising off pending the owner's confirmation. Keep Auto ads off and keep ad loaders out of the home page, tools, menus, guides, and policy pages. Publisher verification tags and ads.txt do not load ads. Cozy Fit uses its own disabled settings in `games/cozy-fit-game/ads-config.js`. Its browser controller only considers advancing from a completed level. The level map has no ad placement.

Twenty-one standalone games have an inline `ads` object. Glowpond and the ten arcade games only consider a break on a player-initiated transition from the results screen. Their `interstitials` switch is off. At most 60 seconds count between inputs so an unattended board cannot accumulate unlimited play time. The flags `enabled`, `h5Approved` and `consentReady` are off. Verify the publisher account and domain, H5 approval, Google consent requirements and the actual consent integration before enabling H5. A configuration flag cannot collect or verify a visitor's consent. Reef Sort and Skyline Lift also have an optional `bannerSlot`. Leave it empty for a banner-free experience.

Underleaf can only check eligibility when the player chooses Keep exploring after capturing all 28 flags. Mango Bay Kitchen only checks eligibility after the player finishes a shift and selects the next day. Free play and Lunch Rush stay ad-free. The escape games keep all hints free. Their only prepared placement is a replay after completing an escape. Players can restart for free. Completed reward views can provide one continue, extra time or an extra bottle where applicable. A full-screen break is eligible only on an appropriate transition after at least four eligible completions and four minutes of active play. A five-minute cooldown applies across these games in the same tab when session storage is available. Coast Shift's free drive has no ads. Test skipped, unavailable, interrupted and completed views with simulated responses before any live traffic.

Read [ADSENSE-READINESS.md](ADSENSE-READINESS.md) for the work completed, testing limits, official references, and live checks. These local changes have not been deployed or submitted to Google.
