# Underleaf game plan

[Play the standalone game](games/underleaf-ant-simulator.html) · [Read the controls](games/underleaf-ant-simulator.html#how-to-play) · [Review artwork and audio](GAME-ASSETS.md#underleaf)

**The first thing a player should understand is that a small trip can change the colony.** Carry a berry and a leaf home, look back and see other ants following the route. Spend the haul on a nursery. The three ants that emerge can help bring in the next meal or join the first attack.

![The scout approaching Honey Oak by dragonfly](assets/play-underleaf-ant-simulator.jpg)

## How a run unfolds

| Stage | Player choice | Visible result |
| --- | --- | --- |
| First walk | Take the berry and leaf straight ahead, then walk back to the turquoise flag. | The first delivery pays for the nursery. A gold scent trail brings workers to the discovery. |
| First construction | Spend 4 food and 3 fiber on the nursery, or choose Dig tunnels from the title screen to start below ground. | The nursery hatches three soldiers. Digging gives clay and opens permanent space for rooms. |
| First expedition | Climb Honey Oak and claim the pearl. Decide whether to explore further or send the squad against Briar Watch. | Pearls buy upgrades. Captured flags become places to deposit supplies and travel to. |
| A growing home | Use connected chambers for production. Build shafts if amber and fossils matter more than early output. | Supplies arrive during active play. Each fossil grants 8 maximum health and 3 pearls. |
| Over the canopy | Claim three tree crowns to unlock the dragonfly. Choose a destination on the world map. | The player can cross the garden by air. Rescued grubs still need an escort home on foot. |
| The outer regions | Find a post, bastion and citadel in each of eight outer regions. Dodge a guardian’s warning zones while directing the squad. | Each captured citadel grants a permanent perk. Capturing all 28 flags wins the campaign. Keep exploring to finish the collection. |

There are 29 climbable trees, 80 amber caches, nine grubs to rescue and 12 underground fossils. A player can finish the flag campaign without finding every collectible. The journal shows progress and citadel rewards. The map can override the suggested destination.

## Foraging and risk

A scout returning from a good food source can recruit nestmates with a chemical trail. The game draws on the [review of information use in ant foraging](https://pmc.ncbi.nlm.nih.gov/articles/PMC7212395/) and the [survey of resource distribution and ant recruitment strategies](https://pmc.ncbi.nlm.nih.gov/articles/PMC4267257/). Ant species use different strategies. The gold dots, worker numbers and payouts are game design choices.

- The first find starts a record of the path the scout actually walks. Backtracking trims loops. A route expires after 55 seconds or 137 recorded points. A flight or relocation breaks the record.
- Walking a useful distance back to a friendly flag sends two workers to the first find. With a squad set to **Forage** before delivery, a third worker joins. The route ends after a single return per worker. Up to three routes can run together.
- Each worker carries about one third of the first find’s food and fiber, rounded up. A berry gives 4 food immediately on deposit. Two workers can bring another 4 food in total. Workers never get paid for standing still. Finishing a trip credits storage once.
- **Follow** keeps the squad nearby. **Forage** assigns separate nearby supplies and prioritizes defense against immediate threats. **Charge** lets soldiers engage farther away. This choice affects how early a player commits the squad to a siege.
- The ant loses the contents of its bag on defeat. Supplies already stored remain safe. A direct trip home secures the harvest. A longer trip can fill the bag but adds danger and can lose the scent.

## Underground construction

The arrangement of rooms along shafts is inspired by casts documented in [The nest architecture of the Florida harvester ant](https://pmc.ncbi.nlm.nih.gov/articles/PMC528881/). Three 81 × 81 grids give the player 19,683 tile positions including the starting chamber. Each layer is a gameplay abstraction. The player chooses the route and room function.

| Layer | How to recognize it | Reason to visit |
| --- | --- | --- |
| Amber Hollow | Warm root veins, clay and lamplight | Visit the queen, build the first farm and secure a route out. |
| Glowcap Grotto | Turquoise fungi and pale mycelium | Expand beyond the first floor and decide where the second shaft should go. |
| Crystal Deep | Violet mineral veins and blue crystals | Find the last four fossils and extend the production network. |

Hold the shovel or Space and steer. A diagonal input cuts connected steps. The gold glint shows the wall the jaws will hit. Tap a tile on the map to mark it. The objective gives directions or identifies the target layer. Reaching the tile or reloading clears this temporary marker.

| Building | Starting clay | Effect |
| --- | ---: | --- |
| Mushroom farm | 4 | 3 food per tier every 42 seconds of play |
| Root weavery | 4 | 3 fiber per tier every 42 seconds of play |
| Amber kiln | 9 | 1 pearl per tier every third harvest |
| Excavator lodge | 6 | 12% faster excavation per tier, capped at 96% |
| Shaft | 7 | A two-way link to the next layer |

Workers clear a three-by-three room around the build site. Room centers need space between them. Check the map before digging toward a shaft so an occupied destination does not block construction. A shared path search directs couriers through connected tunnels.

## Combat and fairness

- Arrival by glider must give the same defensive response as arriving on foot. A dormant camp wakes on landing or on its first incoming strike. A living guard protects its flag.
- A squad can reach 20 soldiers. Only the player interrupts ordinary enemies. Guardians take 30% of incoming soldier damage, so approaching with a large squad still leaves room for the guardian’s attack patterns. The player’s own bite retains full force.
- **Frost Weaver** threatens the scout and nearby allies. Move away from allies to separate the targets. **Cinder Horn** marks rings. Move into the gaps. Time a dodge with X or the dash button before the rings resolve.
- Stragglers regroup with their existing health and cooldowns. Downed soldiers recover during travel and three times faster at a base.
- No ad interrupts a fight, a harvest, a dig or a recovery. The site’s optional break check remains at the voluntary return to exploration after campaign completion. Live ads are disabled.

## Art direction and browser budget

ImageGen supplied four environment sheets. [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html) lets many objects share a mesh and material. Grouping images and reusing buffers follow [MDN’s WebGL guidance](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices). The game embeds its art, audio and renderer in one HTML file.

- Distinguish walkable paths with warm soil against green moss. Keep berry red and leaf green legible. Tall plants frame the route. Close scenery fades around the scout so the player can see through an obstructing leaf.
- Give blades a curved silhouette, fronds a central ridge and flowers overlapping petals. Use bark on the trunk, branches and roots. Use cross-cut grain on the landing at the crown. Smaller flowers in the distance use a simpler mesh.
- Use world coordinates for ground texture across tile edges. Project rock patterns across adjacent tunnel walls. Nearby faces rebuild when digging changes the gallery. Wind and water motion respect reduced motion.
- Keep 25 surface tiles active near the ground and 49 when surveying from above. Dispose of departing terrain geometry. The central meadow shares vertex data across 36 independently culled patches. The Light setting reduces pixel load, shadow work and nearby detail.
- Save durable discoveries, structures, materials and completed deliveries locally. Trail paths, active workers on them, temporary map pins and unfinished fights are session state. Earlier saves without the new fields start with an empty trail counter.

## Release and next playtest

Run [the browser checks](scripts/check-underleaf.mjs) for campaign progression, fresh starts, old saves, movement, chamber upgrades, guardian encounters and repeated travel. The campaign check advances fixed steps and places the scout near destinations. The first-flag check starts from home and uses ordinary movement. The mobile checks emulate touch and orientation changes.

The following are targets for a future hands-on playtest, not measured results.

1. Watch five first-time players. Aim for four to hatch soldiers or open a chamber within two minutes without coaching. If they miss the trail, adjust the camera cue on delivery before adding more text.
2. Ask each player to mark a fossil on another layer and travel there. If they lose direction, show the nearest usable shaft on the map. Check whether bright mineral veins compete with the dig marker.
3. Compare a small squad with a full army at the same citadel. Check that players have time to recognize the warning ring and dodge at least once. Adjust the warning duration before raising enemy health.
4. Profile a low-end phone and a desktop with a busy colony. Target steady 30 FPS on Light and 60 FPS on a capable desktop. Repeat a pond flight, a large battle, an underground harvest and a return home. Inspect memory after repeated loops and verify recovery from app switching.
