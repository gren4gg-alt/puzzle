# Broshere advertising and search checklist

Updated December 28, 2026. This describes the local project. The owner publishes from GitHub. No ads, account settings, review requests or site files were sent to Google by these changes.

## What is ready locally

- Visitors can reach [About](about.html), [Contact](contact.html), [Privacy](privacy.html), [site terms](terms.html) and [game terms](game-terms.html). Privacy covers local saves, browser processing, third-party access, advertising technology, and choices for personalized ads.
- The [game library](games/gameindex.html) has plain HTML links, search and filters. Players can reach [guides](guides/index.html) and instructions without a sign-in or ad. The homepage, tools, menus, guides and policy screens have no ad placements.
- [ads.txt](ads.txt) matches the publisher verification tag in [index.html](index.html). This comparison checks the files only. Confirm ownership in the account. [robots.txt](robots.txt) points to the [sitemap](sitemap.xml).
- Each game has a canonical address, its own description, VideoGame structured data, a 1280 × 720 game preview and an image entry in the sitemap. The directory has a corresponding ItemList. The [search checker](scripts/check-game-search.mjs) verifies that those records agree.

## Planned placements

All browser advertising is disabled. The limits below are choices for Broshere’s player experience. They can be made more conservative. Google may serve fewer ads than these limits allow.

| Games | Possible placement after approval | Protected play |
| --- | --- | --- |
| Underleaf | Choosing Keep exploring after capturing the 28th flag | The only prepared transition follows the final crown. Exploration, battles, building, recovery and travel stay uninterrupted. |
| Mango Bay Kitchen | Choosing the next day on a completed shift report | No breaks during an order, between customers, in free play, during Lunch Rush or while upgrading. Only active shift cooking counts for up to 60 seconds after each input. |
| The Last Hour, Stormglass House, Last Orbit | Replay after an escape is complete | Free hints and navigation. No placement on a puzzle, a room change, a pause or the first start. |
| Reef Crown, Powder Break, Coast Shift | Optional continue at the end of an eligible run or a break before replay | Free restart. No break during a run. Coast Shift free drive stays ad-free. |
| Skyline Lift, Reef Sort | Optional reward or break on a transition | Banners have no slot ID and stay off. Avoid any overlap with controls. |
| Cozy Fit | Advancing to the next puzzle after a completed level | No placement on the level map, in settings or while solving. |
| Cloud Putt, Moonhook, Copper Grove, Bento Band, Switchyard, Prism Post, Reef Rally, Honey Circuit, Ice Freight, Rune Vault and Glowpond | Player starts a new round or the next board from the results screen | No break on a reset, opening a guide or choosing a level. At most 60 seconds count between inputs. |
| Word Fall, ROLL, Drift Hop and Dune Runner | No browser ad loader | Keep the existing experience unless a placement is planned and tested. |

Limit full-screen breaks to natural transitions after four eligible completions and at least four minutes of active play. A five-minute cooldown in the browser tab is shared across the prepared games where session storage works. The loader is gated by approval and consent settings and by the production origin. The separate Cozy Fit native configuration is outside this website checklist.

An optional reward requires the player's choice and a completed view. A cancellation, timeout before opening, blocked script or missing ad must leave free play available. Do not give a reward on a close callback alone. Keep sound and controls paused during the ad, then restore them once. See the [Ad Placement API callback reference](https://developers.google.com/ad-placement/apis/adbreak).

## Before requesting site review

1. Publish the public pages and their assets together. Check the HTTPS site on a phone and a desktop, including navigation, contact information, game instructions, disabled-ad state and the new game URLs. Check for stale caches and broken links. Test that the support mailbox can receive mail.
2. Confirm you have rights to the content and assets. Compare the live site with Google’s [site readiness guidance](https://support.google.com/adsense/answer/7299563?hl=en). Address any issue stated in the account. Useful original games, accurate instructions and working navigation matter more than a target page count.
3. Verify the domain, publisher ID and verification method in AdSense. Check the live root [ads.txt](https://broshere.com/ads.txt). Keep Auto ads off to respect the site’s placement policy. Request review through [AdSense Sites](https://support.google.com/adsense/answer/12169212?hl=en) when the public version is ready.
4. Check that the public privacy page describes the actual host, services and vendors. See Google’s [required privacy disclosures](https://support.google.com/adsense/answer/1348695?hl=en). Review any applicable audience or regional rules with a qualified adviser if needed.

## Before serving ads

1. Wait for account and site approval. [H5 Games Ads](https://support.google.com/adsense/answer/1705831?hl=en) is a separate application for in-game interstitial and rewarded formats. Confirm access to that product before enabling it.
2. Integrate the appropriate consent experience. Google requires a certified CMP integrated with the IAB TCF for personalized advertising in the EEA, UK and Switzerland. Check the [current Google consent requirements](https://support.google.com/adsense/answer/13554116?hl=en) for the planned formats and audience. A configuration flag cannot collect consent, interpret a choice or handle withdrawal. Keep requests blocked until the required checks succeed.
3. Confirm the owner wants to activate a placement. In the twenty-one single-file games with a loader, inspect the local `ads` object and the individual format switches. Keep `interstitials` off on the arcade games until their placement has been tested. In Cozy Fit inspect `games/cozy-fit-game/ads-config.js`. Leave unused slots empty. Do not add a site-wide ad script.
4. Test with simulated responses and Google’s test mode. Check dismissal, no fill, repeated callbacks, loss of focus, app switching, page exit, audio and free restart. Never click your own live ads. Recheck the consent UI and privacy disclosures on the production domain.
5. Start conservatively. Review completion rates, return visits and earnings together using available aggregate reports. Reconsider a placement if play suffers. No revenue or approval is guaranteed.

## Search and verification

After publishing, verify the property in Search Console, submit the live [sitemap](https://broshere.com/sitemap.xml) and inspect a new game and guide URL. Check how the crawled page and full-size image load. Use [Google’s sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap), [image sitemap reference](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps) and [Discover guidance](https://developers.google.com/search/docs/appearance/google-discover). Indexing, rankings and Discover appearances remain Google’s decisions.

Run the checks in the [README](README.md). The offline advertising check validates the pre-approval defaults and simulates Cozy Fit browser callbacks. The Chrome tests cover the other prepared games. They do not inspect your account, serve live ads or certify legal compliance.
