# Bearbend Farm

*A first-person, single-player farming game set at the edge of a Pacific Northwest forest. Working title and proposed production plan.*

![Concept art looking across the wet vegetable beds at the dairy barn, henhouse and a black bear beyond the orchard gate](planning/bearbend-porch.webp)

*ImageGen art-direction study. The playable scene will need original 3D models, lighting, animation and sound. The image sets a visual target.*

## 01 / The promise

**One file to play.** The target is `bearbend-farm.html`, with the 3D engine, farm, animals, textures and sound inside it. Build the models directly in Three.js without Blender. The design document and its concept art stay separate from the playable release.

You know the place well enough to hear when something is wrong. At dawn, Juniper waits at the sound of the milk pail. By noon, rain has saved you a watering trip. At dusk, the hens fall silent. The orchard gate is swinging. Beyond it, a black bear is testing the fence near the feed shed.

**This farm has no ending.** Live through as many years as you like. Reopening the roadside dairy is one possible first-year milestone. You might spend the same year breeding prize sheep, laying out a beautiful orchard or building a village bakery instead. Players decide what to grow, which animals to raise, what to sell and how to protect the farm. A good farmer can go a whole year without a single destructive bear raid. The animals still visit the valley.

- **Feel** the work of pulling roots from wet ground, latching a door and carrying warm milk across a cold yard.
- **Learn** the animals by their calls, markings, habits and the paths they take home.
- **Change** the land visibly. Repaired fences, planted orchards, new drains and working sheds remain where the player built them.
- **Protect** the herd through preparation and good decisions. The most satisfying outcome is a safe herd, a quiet night and a bear disappearing into the trees.

## 02 / Scope and pace

| Release step | What the player gets | What must be proven |
| --- | --- | --- |
| First playable | One detailed homestead, 7 spring days, 3 hens, 1 dairy cow, radishes, peas, a black bear and ambient birds. Clear weather, rain, a working market and three placeable improvements. Continue beyond day seven on a repeating spring calendar. | One memorable evening and a reason to come back the next morning. |
| Spring release | 14 days, 4 crop types, a larger pasture, deer, raccoons, a neighbor and a cooperative delivery contract. Roll into another spring with new orders, different weather and the same farm. | Players can choose different ways to make money and prevent damage. |
| Endless seasons | Four 14-day seasons, 12 crops, 6 domestic species including the dog, 6 active wildlife species, a tractor, processing and the restored roadside dairy. | The seasons change what players actually do. Winter turns straight into the next spring. No final screen and no reset. |

A day runs from 06:00 to 20:00 in **12 real minutes** at standard speed. A seven-day run takes up to 84 minutes of daytime play. Each full year allows about 11 hours before optional events and time spent in paused menus. Sleep early, save mid-task or slow the clock to half speed. No crops dry out, animals starve or raids occur while the game is closed.

The first build should spend its detail budget on the space between the player's boots and the treeline. Expand the valley only after the first yard feels alive.

## 03 / The first 12 minutes

| Time | What happens | What the player discovers |
| --- | --- | --- |
| 0:00–0:40 | Step onto the porch. Rain drips from the gutter. A hen crosses the path and the cow calls from the barn. | Move, look and follow sound. No compulsory tutorial window. |
| 0:40–2:00 | Lift the coop latch, fill the feeder and gather three eggs. | The flock follows the feed scoop. The basket fills visibly. |
| 2:00–3:30 | Refill the trough and milk Juniper. | Her posture relaxes. A short rhythm builds a steady stream into the pail. |
| 3:30–5:30 | Pull eight ripe radish bunches, plant the empty row and water it. | Soil, roots and leaves show what changed. A full-row action unlocks after the first two plants. |
| 5:30–7:00 | Pack the roadside order. The cooperative collects the crate and credits the sale immediately. | The first receipts cover seed and one of two upgrades, or can be saved for irrigation. |
| 7:00–10:00 | Explore the creek, examine prints in wet soil, repair the pasture or check storage. | A muddy track leads from the trees toward yesterday's spill. |
| 10:00–12:00 | Call the animals home, count them in, secure feed and watch the treeline from the porch. | The first evening is quiet. A distant silhouette introduces the visitor before any damage is possible. |

**Day two is the first test.** The same trail is visible at the orchard. A secured farm gets an uninterrupted wildlife sighting. An exposed farm gets a warning and a chance to act.

## 04 / A farm you can navigate by sight

The starting clearing is roughly 160 × 120 metres. Keep ordinary chores inside a 45-metre loop. The first-person camera starts on the south porch looking north. A warm barn doorway, a tall water tank and a forked cedar provide bearings without an always-on minimap.

| Place | Use during the day | Use at dusk |
| --- | --- | --- |
| South porch and farmhouse | Ledger, forecast, sleep, kitchen and photo album | Sheltered view of the gates and access to the yard controls |
| Southwest garden | Starter beds, compost, irrigation and seed rack | Check soil and cover delicate plants |
| West barn and pasture | Milk, brush, feed, graze and mend fences | Bring the cow inside and check the stall |
| Central henhouse | Eggs, grain, nest boxes and a roofed run | Count three hens and secure the latch |
| East feed shed and orchard | Store feed, gather fruit and service gates | Look for tracks and check the shutters |
| North creek and woods | Water intake, wildlife photos and foraging | An unobstructed route back into the forest |
| South road | Produce sales, supply pickup and neighbor contracts | Review tomorrow's order and delivery price |

Leave a sightline from the porch to both entrances. A tired player should be able to find home by following the warm barn light. In later seasons open the uphill hayfield, abandoned dairy, creek crossing and old orchard as useful destinations. These land parcels connect to the original homestead without replacing it.

## 05 / Farming with your hands

**A row is the unit of work.** The player can inspect every plant, yet one continuous motion can handle the row. At the starter bed, eight visible planting positions share a soil record. Store growth and harvest readiness per position so half a row can be picked.

| Action | Input and feedback | How repetition gets lighter |
| --- | --- | --- |
| Prepare | Draw a hoe along the row. Soil folds away and stones roll aside. | A long stroke follows the furrow. A later cultivator handles parallel rows. |
| Sow | Pick a packet and drag along the furrow. Ghost spacing appears only while aiming. | One hold spaces the remaining seeds. Cancelling returns unused seed. |
| Water | Tilt the can. Wet ground darkens and the sound changes as it saturates. | Rain contributes automatically. A sprinkler handles one connected bed. |
| Harvest | Grip leaves and pull. Roots resist briefly, then release with loose soil. | Hold to gather adjacent ripe bunches. Unripe plants stay put. |
| Pack | Sort a crate by freshness and order requirements. | Repeat the last order with one button. Preview quantity and payment before confirming. |

### Crop rules

Use five readable stages from seed through sprout, leaf, flowering or bulking, and harvest. A dry day pauses growth. Good moisture advances one stage of the crop's growth schedule overnight. Persistent saturation after two nights affects quality until drainage improves. Compost restores fertility. A visible leaf curl, soil sheen and a short inspection label explain each issue. The starter bed has good drainage and no hidden fertility penalty.

The crop calendar takes inspiration from [Oregon State University’s spring planting calendar](https://extension.oregonstate.edu/catalog/em-9476-april-garden-calendar) and [radish growing guide](https://extension.oregonstate.edu/imported-publication/radishes). All growth times and prices below are accelerated game values.

| Planting window | Crops and proposed nights to first harvest | Why grow them |
| --- | --- | --- |
| Spring | Radish 3, peas 5, spinach 4, carrot 6 | Quick cash, trellis picking, repeated leaf cuts and storage |
| Summer | Tomato 6, sweet corn 8, sunflower 7, beans 5 | Repeated harvests, animal feed, oilseed and bulk orders |
| Autumn | Pumpkin 9, beet 5, cabbage 7, potato 6 | Festival contracts, preserved food and cellar stock |
| Winter | Greenhouse spinach and radish, stored roots, dairy | Keep cash moving through processing and repairs |

The first week supplies one extra pea packet and a small trellis bed. Its first picking is an optional neighbor gift for a cosmetic seed tin. Keep that tutorial gift outside the cash ledger. Later pea harvests enter the regular market. Show how many warm nights remain before a player buys late-season seeds.

## 06 / Animals that players remember

Give every domestic animal persistent markings, a name, an age, a favorite spot and a response to the farmer. Start with Juniper, a white and caramel dairy cow, and three individually marked hens called Pepper, Pip and Marigold. Let players rename them.

| Animal | What to notice | How care changes the farm |
| --- | --- | --- |
| Cow | Checks the trough, chews slowly in shade, flicks an ear at the pail and hesitates on slick ground | Milk, manure and later cheese. A familiar routine makes milking faster. |
| Hens | Scratch in loose dirt, dust-bathe, choose nests and bunch together when startled | Eggs, compost and an early warning from the yard |
| Goats | Browse hedges and test low gates | Milk and brush clearing, with a reason to reinforce boundaries |
| Sheep | Cluster near their flock and seek cover in bad weather | Wool, bedding and seasonal shearing orders |
| Ducks | Follow a pond route and search wet beds | Eggs and reduced garden pest pressure |
| Sheepdog | Watches the gate, follows a whistle and learns a return route | Helps gather livestock and alerts the farmer from the yard. Never sent after a bear. |

Water, nutrition, comfort and trust drive behavior. Hovering or tapping gives a plain-language clue such as “Juniper keeps looking at the empty trough.” A missed chore lowers future production with a clear recovery task. A frightened animal needs quiet and shelter. No permanent animal loss in standard play.

Use hand-authored paths for gates and narrow stalls, local avoidance in open pasture and reserved spots at feeders. A gate checks the whole animal's body before closing. If a hen cannot reach home, highlight the obstruction and allow the player to open another route. Never charge the player for an animal navigation failure.

## 07 / Bear attacks with consequences

A black bear is a returning individual. Give it a pale muzzle and a small crescent of lighter fur on one shoulder so the player can recognize it from a distance. It might be seen drinking at the creek, crossing the meadow or investigating food. An attack is a physical event with weight, sound and visible damage.

Washington’s wildlife agency describes black bears using forest edges and being attracted to available food, including fruit and unsecured animal enclosures. [Washington Department of Fish and Wildlife, black bear](https://wdfw.wa.gov/species-habitats/species/ursus-americanus). The encounter logic, gates and timings are fictional mechanics for this game.

### How the first encounter plays

1. **Sign.** In daylight, prints and disturbed soil identify the orchard approach. The ledger gives one useful clue about exposed supplies. An accessible sound caption identifies the direction.
2. **Approach.** The forest falls quiet. A branch cracks. The bear emerges at a real trail entrance and tests the air. Music stays out so the player can hear the animals.
3. **Decision.** For at least 25 real seconds, the game displays the herd count and a clear retreat route. From the farmhouse panel, call stragglers into the inner run, close the feed shutter or operate the pasture gate. A safety catch prevents trapping livestock. The bear always has a route back to the woods.
4. **Impact.** If feed remains exposed, the bear braces, flexes a rail, snaps a latch and pulls a sack loose. If a player stays exposed in its path, a short charge can knock the player down. Fade back into the farmhouse and drop the carried crate at a recoverable location. No gore, mandatory combat or animal killing.
5. **Departure.** The bear takes what it can carry and leaves. A prepared farm instead gets a close wildlife-viewing opportunity. The player can record a photo from shelter.
6. **Dawn.** Visible tracks and the damage report tell the same story. “Feed shed latch broke. Two feed sets lost. The closed run kept all three hens safe.” Select the broken latch to mark the repair.

### Fair encounter rules

- During a scheduled visit, score each reachable food source separately. Start tests with exposed feed at 4 points, fallen orchard fruit at 2, uncollected scraps at 2 and a previous successful visit at 1. Secure storage removes that food target. A memory point alone cannot trigger an attack.
- Below 3 points, the bear passes through. At 3 or more, it investigates. Only a still-exposed target can take damage. Recheck gates, food and escape access just before impact. The warning pauses when a menu opens.
- Day one is protected. Day two demonstrates a visit. Allow at least two full quiet nights after a damaging raid. Limit the first week to one damaging bear event. No piled-up deer or raccoon losses on the same night.
- The tutorial limits total damage to two daily feed sets and one latch. A photo taken from shelter and a clean prevention both earn journal credit. No reward for provoking an attack.
- **Peaceful** keeps sightings and removes raids. **Standard** uses the rules above. **Frontier** adds more difficult weather and repair decisions after the first spring. Any player can switch to Peaceful.
- If players sleep early on a warning night, show the gate and animal checklist. Offer a secure-and-sleep action when all animals are accounted for. Never silently skip a defense decision.

## 08 / The rest of the valley

| Wildlife | Sign and behavior | What players can do |
| --- | --- | --- |
| Deer | Browsed tips and hoofprints near the vegetable beds | Protect a valuable row or photograph the herd at dawn |
| Raccoon | Muddy prints near a simple latch and a tipped egg basket | Fit a second catch and collect eggs before evening |
| Fox | A reddish shape near the hedge makes hens rush toward cover | Maintain the roofed run and fix gaps before dark |
| Rabbit | A shallow scrape and clipped seedlings near the fence | Install low mesh around new beds |
| Elk | A seasonal herd crosses the upper meadow and can block a tractor route | Read the migration board, leave a route open or take the longer lane |

Along with the bear, these form six active wildlife species. Birds, moths, bees and frogs provide quieter encounters. The journal records behavior and the season of a sighting. A wildlife photographer can unlock a better lens and framed farmhouse prints. Most encounters should end peacefully.

## 09 / A farm that never ends

**Keep the same farm forever.** After winter day 14 comes spring day 1 of the next year. Keep the same animals, named bloodlines, trust, buildings, layouts, machines, orchard age, stored goods, photos and relationships. Crossing a year boundary never resets the land, asks for a prestige sacrifice or triggers credits. After the first 7-day demonstration, keep playing spring days with the same save until new seasons arrive.

| Rhythm | Something to look forward to |
| --- | --- |
| A 90-second visit | Collect a finished batch, pet an animal, sell one order and choose what the workshop should make next. Save before leaving. |
| One farm day | Care for the herd, plant a row, finish a delivery or place a building. Something in the yard looks different afterward. |
| Every 7 farm days | Choose one of three cooperative projects. A dairy delivery, a produce box or a wildlife survey can fill the same community slot. Reroll one for free. |
| Every season | A market fair judges quality, a visitor places an unusual order, the weather changes and a new parcel can be surveyed. Unclaimed cosmetics return. |
| Every year | Review a photo album of the yard across seasons. Choose next year's focus or ignore the suggestions. The next morning starts immediately. |
| Established farm | Build specialized production districts, develop animal family lines with distinct coats and temperaments, rearrange paths, improve the visitor stalls and chase personal records. |

Offer parallel paths through **grower, rancher, maker, builder and naturalist** activities. Each path unlocks practical recipes first. Later reputation gives alternate roofs, trim, gate styles, heirloom colors and album frames. After the last authored unlock, the same systems remain playable with new combinations of buyers, crop qualities, weather, animal pedigrees, fair themes and weekly orders. Rotation is generated from the farm seed, year and week. Avoid identical offers in consecutive weeks.

Keep essential tools available through regular sales. Never demand a specific profession, daily login, perfect streak or paid currency. Once the farm can afford every building, meaningful choices come from land use, route length, animal welfare, order mix and personal style. Prices and damage do not inflate forever.

## 10 / Place, build and redesign

Open **Build** from the tool wheel or press B. The camera rises into an angled overhead view with a grid toggle. Time pauses while arranging the farm. Drag a full-size preview, rotate it, see access doors and costs, and confirm. Zoom back to ground level to inspect the timber, windows, gutters and paths. Furniture and ornaments use a smaller free-placement snap.

- Start with a 2-metre grid, a level yard and optional foundation snapping on gentle slopes. Show footprints, service radius, paths and any blocked door. Use icons and words as well as color.
- Check the path from each animal to shelter and water and from the porch to the road. Keep the creek bank and forest escape corridor clear. Highlight a blocking tile with a specific fix.
- Place a small purchase instantly. Larger buildings rise through foundation, framing and finished stages as the player delivers materials. A project can wait without losing resources. Never lock construction behind a real-world timer.
- Undo recent placements, move finished buildings at no cost and preview changes before confirming. An occupied barn moves with its residents after path validation. Store decor, preserve workshop queues and offer a clear salvage quote before removing a structure. Protect the last available shelter and starting well.
- Upgrade in place. Level one unlocks the function, level two improves capacity or tool reach, level three adds a labor-saving option and a visible extension. Let players choose the roof, siding and trim independently of production level.

### Building catalog and unlocks

The first three improvements are playable first-week purchases. All other prices and unlocks are proposals for expansion. A player can keep a small farm or fit several workshops on a parcel.

| Building or improvement | First cost | New decision or benefit |
| --- | --- | --- |
| Bear-resistant feed bin | $64 | Secure feed automatically when stored. The starter barn still works manually. |
| Pasture gate and fence | $64 | Repair the grazing route and rearrange fence runs. Save $3 on suitable grazing days from week two. |
| Sprinkler | $96 | Cover an eight-plant bed. Later connect several heads to a tank. |
| Henhouse and covered run | $120 + 8 boards | Keep three more hens. Add nest boxes and a collection hatch. |
| Tool shed and saw bench | $140 + 6 boards | Turn fallen timber into boards. The cooperative sells starter boards to prevent a circular dependency. |
| Hayloft and silo | $180 + 10 boards | Store surplus grass and grain for winter. |
| Extended barn | $260 + 14 boards | Add two cattle stalls, brushing area and later a milking bay. |
| Greenhouse | $300 + 8 glass | Grow through cold weather. Choose seedlings or winter vegetables. |
| Grain mill | $340 + 10 stone | Divide corn between animal meal and flour. |
| Dairy and cool room | $400 + 16 boards | Choose quick butter or higher-value aged cheese. Reopen the roadside dairy sign. |
| Orchard and apiary | $260 + 8 boards | Add fruit and honey orders. Pick up windfalls before dusk. |
| Goat shelter, sheepfold and duck house | $160–240 each | Extend the farm into browsing, wool or pond products. |
| Workshop and machinery garage | $520 + 12 metal | Service a compact tractor, cart, cultivator and mower. |
| Bakery and preserve kitchen | $450 each | Combine flour, eggs, milk, berries and fruit into higher-value goods. |
| Farm shop and market stalls | $650 + 20 boards | Set a product display and serve visiting customers. |
| Kennel, observation hide and photo cabin | $100–220 each | Train the sheepdog, observe wildlife and display photos. |
| Paths, orchard arches, ponds, benches, lamps, flower borders and signs | From $2 | Design a farm with a recognizable silhouette and better walking routes. |

Buy neighboring parcels in any connected direction after the starter field. The creek plot favors irrigation, the upper meadow favors livestock and the roadside lot favors retail. Add further satellite plots through a land office using reusable terrain templates with varied slopes and water access. Only the current district needs fully animated animals. Distant plots use the same production ledger. Endless time and repeatable expansion are the goal. The number of high-detail objects visible together will depend on real device tests.

## 11 / Money, orders and production

Start with $40 and seven days of feed. Three eggs at $3 and a pail of milk at $15 bring in $24 per day. Eight ripe radishes sell for $32. One packet of seed costs $8. Replant on days 1, 4 and 7 after three watered nights each time. The illustration assumes full animal care, ordinary prices, one new purchase per day and no optional gifts sold.

| Day | Animal sales | Crop sales less seed | Purchase | Closing cash |
| --- | ---: | ---: | --- | ---: |
| 1 | $24 | $24 | Feed bin $64 | $24 |
| 2 | $24 | — | Save | $48 |
| 3 | $24 | — | Save | $72 |
| 4 | $24 | $24 | Sprinkler $96 | $24 |
| 5 | $24 | — | Save | $48 |
| 6 | $24 | — | Save | $72 |
| 7 | $24 | $24 | Pasture repair $64 | $56 |

With $40 at the start, $168 in animal sales, $72 net from crops and $224 spent on improvements, **$56 remains**. Selecting pasture first and leaving feed outside on night two can cost $12 to replace two feed sets and $8 to replace a latch. That leaves $36 after all three improvements. Repair payments can wait for the next sale. A repeatable two-minute neighbor chore earns $12 if the player runs out of cash. The first week has no interest, rent or forced restart.

### Production chains

| Inputs | Workshop | Proposed output | Choice |
| --- | --- | --- | --- |
| 2 milk pails | Dairy | Butter, $38 after one active day | Sell milk now for $30 or wait for an extra $8 |
| 3 milk pails | Cool room | Cheese, $65 after two active days | Accept a longer order or reserve space for tomorrow |
| Corn | Grain mill | Flour or feed | Save a feed purchase or prepare bakery stock |
| Flour + eggs + butter | Bakery | Breakfast baskets | Meet town orders or serve the farm shop |
| Fruit + honey | Preserve kitchen | Jam | Preserve the autumn surplus for winter |
| Wool | Loom | Blankets | Furnish the cabin or supply a winter fair |

Every workshop has a visible queue. Ingredients are reserved once, a completed batch waits safely in storage and cancelled unstarted jobs return their inputs. Show the sale price of all inputs alongside the expected margin. Begin with two slots. Later add repeat recipes with minimum reserves so the mill cannot consume tomorrow's animal feed.

Rotate buyers among the café, lodge, grocer, school kitchen and market stall. Keep a guaranteed base buyer for basic goods. Limit ordinary price variation to 15% around the reference price after week one. Offer only contracts that the current farm can complete, show the deadline in farm days and allow a free decline. Reputation unlocks larger orders and cosmetic styles. No account, paywall or mandatory multiplayer.

## 12 / Seasons and the first year

| Season | Weather and farm routine | Optional milestone |
| --- | --- | --- |
| Spring | Fresh mud, moving cloud shadows, short showers and cool-weather beds | Repair pasture, try the sprinkler and supply a produce box |
| Summer | Dusty lanes, dry ground, deep shade and afternoon storms | Install a water tank and mow the first hayfield |
| Autumn | Orange orchard light, longer shadows, windfalls and heavier wildlife interest | Open the mill, preserve fruit and choose winter feed reserves |
| Winter | Frost, tracks in snow, breath in cold air, creaking timber and shorter grazing windows | Keep production going indoors and reopen the dairy |

Young animals mature over farm seasons. Breeding is optional, requires free stall space and previews likely markings and temperament. Retired animals can move to a sanctuary with their name and a photo retained in the album. No forced deaths from elapsed time.

If a player skips the dairy, every new year still begins. In the second year a rancher might add a sheepfold and hire a morning helper. A grower might buy the creek bank, build a greenhouse and specialize in winter vegetables. Players can change direction without selling the original farm.

## 13 / The visual and audio standard

Treat AAA quality as an acceptance test for close-up work. Approve three real gameplay shots before expanding the map.

| Shot | What has to be visible | What sends the shot back |
| --- | --- | --- |
| Knee-height view of the vegetable row after rain | Mud caught on the boot, soil clumps on a root, water running off a tilted leaf, individual plant variation | Flat painted mud, identical leaves, hands missing the tool or floating vegetables |
| Juniper stepping into the warm barn doorway | Shoulder movement under hide, ear turns, hoof contact, eye moisture, steam in cool air and straw compression | Sliding feet, rigid neck turns, waxy skin or clipping through the door |
| Bear turning under the porch light at dusk | Shoulder weight, shifting wet coat, breath, paw tracks, fence flex and a legible retreat route | A toy silhouette, repeating fur texture, instant turns, a pop-in or unreadable black shadows |

### Building the 3D world directly in Three.js

Use ImageGen for animal reference views, material textures, environment studies and menu artwork. Build the actual 3D shapes and animation in JavaScript. Store the measurements, joint positions and movement curves in the same file as the game.

- **Animals.** Shape connected surfaces around hand-placed cross-sections for the head, neck, chest, belly and limbs. Give the bear, cow and hens distinct anatomy and skeletons. Bind the skin to moving joints. Align hooves and paws to the ground during each planted step. Vary coats and markings on a shared body mesh so a herd does not require a file per animal.
- **Close-ups.** Model eyelids, muzzle, ears and tool grips first. Test Juniper chewing, a hen folding a wing and a bear shifting its weight against the gate. Use short strips of fur around silhouettes, plus surface detail for wet coats and mud. If a close-up fails, refine its shape and motion before expanding the herd.
- **Construction.** Assemble buildings from reusable beams, boards, roofs, doors and windows. A larger barn adds bays to the existing structure. Store dimensions, upgrades, paint and placement in the save. Generate the same layout on reload.
- **Fields and equipment.** Reuse plant shapes at different growth stages, with seeded variation in height and leaf angle. Build vehicles from reusable parts with steering, suspension, wheel contact, implement height and tire tracks.

Make overcast mornings cool and soft. Let afternoon sun reveal dust in the barn and end a rainy day with warm light reflected in puddles. Use local reflections, moving branches and distant mist. Preserve legibility in the darkest weather. A raindrop must strike a roof differently from soil or a trough.

Use the Sound audio generator for the dawn chorus, roof rain, hoof impacts, wing flutters, breathing, gate hardware, engine load and distinct wildlife cues. Vary repeated sounds and place them in 3D. Duck ambience briefly for danger or a distant animal call. Provide separate sound, music and ambience controls, direction captions and a quiet mode. Any music should be original and sparse.

## 14 / Controls, accessibility and saves

| Action | Desktop | Touch |
| --- | --- | --- |
| Move and look | WASD, mouse, Shift to jog | Left stick and drag the right side |
| Use a tool or interact | Primary click or E, hold for a row | Context button, hold or toggle |
| Choose a tool | Number keys or radial wheel | Thumb wheel with large targets |
| Call animals | C, then choose group | Whistle and group icons |
| Build and rotate | B, drag, R, confirm | Build, drag, rotate button, confirm |
| Plan, save and pause | M for map, Tab for ledger, Escape to pause | Map, notebook and pause buttons |

Use a quiet HUD with time, weather and one selected task. Reveal prices only while trading. Offer camera smoothing, reduced motion, head-bob toggle, larger text, contrast options, remappable controls and an alternative to repeated tapping. Pause time on menus, app switching and focus loss. Make the same core tasks available in portrait and landscape.

Use versioned local saves with a backup generation and a downloadable farm export. Save after transactions, construction, sleep and major encounters. Add periodic checkpoints during play. Record the farm seed, year, day, clock, weather, animal identities, queues, inventory, building positions, terrain changes and encounter stage. Reopening a warning resumes the warning. A processed raid or finished sale cannot apply twice. Detect a second active tab and prevent it replacing a newer farm. A stalled save must show a warning and offer export. Never wipe the farm because the calendar rolled over.

## 15 / One-file browser release

**Default delivery is one playable HTML file for both the demo and the full farm.** Keep the code organized into named sections inside it. Embed Three.js with its license, styles, model definitions, animation curves, compressed WebP texture sheets and compact audio with a cue index. Reuse generated geometry and materials across the farm. New buildings, extra livestock and later years add save data without adding installation files.

| What to keep | Number of files | Purpose |
| --- | ---: | --- |
| Playable game | 1 | Open `bearbend-farm.html` directly or serve it from the arcade. Core gameplay runs offline. |
| Broshere listing | 2 images | Cover and gameplay preview for the library and search pages. Players only need the HTML to play. |
| Planning materials | 0 in the game package | Keep the concept art and design notes out of the release. |

Measure file size and memory separately. Decode the first yard's art and sound first. Defer higher-detail media until needed and release unused resources when moving between parcels. If tests on phones show a real loading problem after optimization, the hosted version can put optional high-detail media in **one extra pack**. Keep essential visuals, sound and gameplay in the HTML so a missing pack is harmless.

**Release check.** Copy only the HTML into an empty folder, block network access, then start a farm, build a pen, meet the bear, save and reload. Repeat on the hosted site. Check that declining ads or losing the connection leaves the farm playable. Browser storage holds normal progress. A backup file is created only when the player chooses Export.

- **Detail where it matters.** Close animals use full animation. Reuse grass, fences, trees and crop geometry across many placements. Reduce bone updates in the distance. Simulate distant parcels as ledgers. Give every nearby animal the same identity after a detail transition.
- **Test targets.** Aim for 60 FPS on a capable desktop and stable 30 FPS on a representative mid-range phone at reduced detail. Measure first interaction, peak memory, worst frame times, cooling behavior and load size on real hardware. Initial packaging target for the demo is 15 MiB or less. These are targets to measure.
- **Light mode.** Reduce shadow range, reflections, vegetation density and distant simulation frequency before reducing the detail of animals the player is touching. Keep targeting, warning cues, animal count and economy identical.
- **Revenue.** Start with one optional rewarded placement on a completed co-op delivery receipt after the required approvals. Leave forced breaks, banners and in-world prompts off. The base economy works with zero ads.
- **Distribution.** When playable, add original in-game previews, accessible controls, a farming guide, accurate search metadata, storage disclosure and library entries. Keep artwork clearly labeled as concept art until actual gameplay exists.

## 16 / Optional rewarded ads across the arcade

**Current status is off.** This is an implementation plan. Confirm approved AdSense account and site, separate H5 Games Ads access, applicable consent and privacy settings, placement tests and owner activation before enabling live requests. Use a separate switch for each game and format. The [H5 Games Ads application](https://support.google.com/adsense/answer/1705831?hl=en) and [reward policies](https://support.google.com/adsense/answer/9121589?hl=en) govern rollout. Recheck both at launch.

### First offer for Bearbend

Pay and save the full order value first. After at least three completed co-op orders, a player at the finished receipt can select a locked cosmetic from a small catalog. Preview the exact barn stain, hand-painted sign or stone path on their farm. If a rewarded video is available, offer one alternative to spending a decor voucher. The same styles are available for free, with one voucher earned every third completed co-op order.

**Example receipt** — “Delivery complete. You earned 42 farm coins. Watch one ad to unlock the cedar-red barn finish for this farm.” Show **Watch ad** and **Return to farm** with equally clear labels. The latter closes the receipt immediately with all earnings. Never show the offer if the item is already owned. A completed view grants the selected appearance permanently, without consuming a voucher. No cash value, player trading, prize draw or paid-only animal care.

The proposed pilot allows at most one completed reward per farm day, two in a rolling 24 hours and at least 15 active minutes between offers. A decline ends the offer for that day. These are design limits for player comfort, subject to playtesting. Hide the option during first-day onboarding, raids, weather emergencies, building, animal treatment, saving and ordinary chores. No prompts while players are trying to avoid a loss. Avoid a second ad on the next transition.

### Runtime behavior for future development

1. Only request availability on an eligible receipt when the site and game switches allow it. Use a simulated provider during development. With no access, consent where required, network or inventory, the receipt still works normally.
2. Follow the [Google Ad Placement API callback reference](https://developers.google.com/ad-placement/apis/adbreak). Bind the current offer to one save ID, transaction ID and reward ID. Show the choice only when `beforeReward` supplies a ready function. Call it only after the player chooses the offer. Reject repeated taps.
3. In `beforeAd`, immediately pause the farm clock, weather, wildlife, crafting, input and audio. Retain the prior mute and pause settings. Save the sale before playback.
4. Grant and persist the selected unlock exactly once on `adViewed`. A dismissal, timeout, blocked script, unavailable placement, generic close or return to the tab cannot grant the item. Keep a transaction record for duplicate callbacks. Never write into a different farm.
5. Let `afterAd` and `adBreakDone` share a single cleanup path. Restore the receipt and prior audio state only when visible and focused. Invalidate stale UI callbacks after navigation. Handle a missing offer before playback without blocking the player. Never restart play behind a visible ad.
6. Test completion, skipping, cancellation, duplicate taps, no fill, ad blocking, network loss, app switching, sound disabled, browser back, reload and repeated callbacks with simulated results. Verify the full delivery payout, item count, time and audio in each case.

### Other games

Build on the existing [arcade readiness checklist](ADSENSE-READINESS.md). Reef Crown, Powder Break, Coast Shift, Skyline Lift and Reef Sort already have reward hooks to review. Keep free play, a free restart or free progression visible in every game. Review the most suitable optional reward separately for each genre. Avoid rolling out the same break everywhere. Start with a small opt-in pilot after approvals. Compare ad availability, accepted offers, completion rate, immediate exits, return visits and earnings per session in aggregate. Turn off a placement if it hurts play or produces missing rewards. No income level is assumed.

## 17 / Build order and go-ahead tests

| Milestone | Deliverable | Acceptance check |
| --- | --- | --- |
| 1. One living yard | Porch, ground, first-person hands, a hoe, one bed, the cow and rain | Walk from porch to barn without visible seams. Approve the crop and cow close-ups on desktop and phone. |
| 2. A working day | Eggs, milk, sowing, daily clock, order crate, cash, sleep and save | Four of five new players make a sale without coaching. Repeating morning chores takes under 90 seconds with assists. |
| 3. Build mode | Place, rotate, relocate and undo the bin, gate and sprinkler | Invalid placements explain the problem. No trapped animals, duplicate costs or lost items after reload. |
| 4. Bear evening | Sign, approach, protected outcome, attack, recovery and photo | Four of five players notice the warning before damage. Test every gate combination, sleeping early and closing the browser mid-raid. |
| 5. First playable week | Seven directed days, continued play, market variation and all six purchase orders | Every purchase order is viable. Recovery remains possible from zero cash. Day eight keeps everything. |
| 6. Full seasons and buildings | Processing, land parcels, wildlife roster, weather, helper routines and annual fairs | Simulate at least 100 farm years, including a save during winter rollover. Check orders, aging, queues, inflation, object counts and load time. |
| 7. Release | Graphics options, mobile controls, accessible prompts, site integration and recovery tests | Repeat a rainy raid with a busy farm, a dense build, exports, backgrounding and cold loads on actual devices. |

**First production decision.** Build the opening yard and one complete playable week before commissioning the full animal roster. If the player cannot recognize Juniper’s needs, see the bear in time and enjoy a second harvest, fix those three moments before adding acreage.
