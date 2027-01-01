# Broshere game assets

The playable files are in [games](games/). This record is for the site owner and stays outside the game menus.

## Three.js and type

- [Reef Crown](games/reef-crown-3d.html), [Powder Break](games/powder-break.html) and [Coast Shift](games/coast-shift.html) include the selected parts of Three.js r180 and Barlow Condensed ExtraBold Italic. The Three.js MIT license and the font’s SIL Open Font License are included in each HTML file.
- [Dune Runner](games/DesertRunner/index.html) uses the project’s existing Three.js r160 API with an embedded renderer, loader and two existing wardrobe models. Its default turquoise relic is drawn from geometry. The original model files remain in the project.
- Space Grotesk and JetBrains Mono are loaded locally by the home page and the game library. The font files came from Fontsource. See [Space Grotesk license](assets/space-grotesk-LICENSE.txt) and [JetBrains Mono license](assets/jetbrains-mono-LICENSE.txt).

## Bearbend Farm

[Bearbend Farm](games/bearbend-farm.html) embeds Three.js r180 with its MIT license and the Nunito Latin font with its SIL Open Font License. Three.js builds and animates the animals, hands, tools, crops and architecture from geometry. ImageGen supplied material sheets for animal coats, wood, earth, foliage and the sky, plus the porch artwork used on the title screen. The generated aerial study guided placement. Eagle View renders the current 3D farm with an orthographic camera.

The valley expansion embeds six more ImageGen texture sheets for fur, feathers, siding, roofing, crops, branches, meadow plants, bark and paths. Procedural terrain, animated water and instanced vegetation surround the farm. The generator uses stable tree IDs to track felling and regrowth in the original save format.

The orchard, quest board, pigs, turkeys, wolves, bow and processing equipment use original procedural geometry. The planting and building menus share an embedded WebP sheet rendered from the game models. Sound supplied pig and turkey calls, wolf howls, bow shots, machine sounds and the quest reward cue.

ImageGen supplied the 16 painted controls, packed into a single embedded WebP sheet. The plant, building and fish thumbnails use renders of the in-game models.

Fishing uses eight original procedural fish models with shared geometry, a 3D rod and reel, a simulated line, a bobbing float and a three-tier fish pond. The rivers reflect the surrounding 3D scenery while fishing. Sound supplied casting, bite, reel and splash effects. All fishing assets are embedded in the game.

Sound generated the farm ambience, rain, animal and action cues, including two axe hits, a falling tree, the well bucket, a river scoop and the delivery truck. The game embeds the recordings and plays them locally through Web Audio. The [cover](assets/bearbend-farm.jpg) uses the title art. The [gameplay preview](assets/play-bearbend-farm.jpg) shows the rendered farm with the controls hidden.

## Underleaf

[Underleaf](games/underleaf-ant-simulator.html) contains its own Three.js r180 bundle, Lilita One and Nunito Latin fonts with MIT and SIL Open Font license notices. The ant, soldiers, queen, grubs, guardians, wild insects, dragonflies, scenery and props are built from original geometry. The terrain, light cycle and animation run locally. Both the [cover](assets/underleaf-ant-simulator.jpg) and [flight preview](assets/play-underleaf-ant-simulator.jpg) are 1280 × 720 captures from the game with the controls hidden.

ImageGen supplied the character portraits, facial texture and a sheet of chitin, leaf and armor textures. Four more ImageGen texture sheets supply the environment. These cover bark, leaf veins, petals, grass, soil, moss, slate, canopy foliage, underground roots, crystals, mycelium, clay, oak rings, pond water, mushrooms and granite. The sheets are embedded as WebP in the game. Three.js maps the textures onto the moving meshes. There are no external model or image requests during play.

The Sound plugin generated the garden ambience and movement, digging and combat sounds. The game uses two existing original interface sounds from the site’s audio library. The embedded MP3 contains one looping ambient cue and short one-shot effects with offsets and durations in `clips`. The game releases audio on page exit and silences playback during pauses.

## Mango Bay Kitchen

[The cooking game](games/mango-bay-kitchen.html) was added on December 28, 2026. It embeds selected parts of Three.js r180, the Latin versions of Lilita One and Nunito from Fontsource and their MIT and SIL Open Font licenses. The chef, six customers, food, appliances, kitchen and animation are original geometry and code. The character proportions and hair draw on the owner’s style reference. The game includes renders of the recipe plates and fallback illustrations made from the same models. The [cover](assets/mango-bay-kitchen.jpg) and [challenge](assets/play-mango-bay-kitchen.jpg) are local 1280 × 720 captures.

The Sound plugin generated the original guitar, marimba and bass instrumental and kitchen sounds. The soundtrack was edited to a 30-second loop with a blended join. The bank also uses previously generated interface and payment sounds. The embedded MP3 in `samples` uses durations and offsets in `clips`. Only `bed` loops.

The built-in ImageGen tool made the distant bay view, embedded as WebP. Its prompt follows.

```text
Wide 16:9 landscape, a polished bright stylized 3D game background plate for a joyful summer cooking game, seen from eye height on a tropical island promenade looking out towards a shallow turquoise lagoon. A little sailboat with a warm coral-red striped sail is left of center, a handful of very small sunlit white fishing cottages with terracotta and peach roofs tucked away amongst palm trees on the rocky headland to the right, distant faceted green islands and friendly soft cloud puffs against a clear cyan sky. Horizon around mid-height. A few large fresh deep green palm leaves enter from the top left corner and the top right. Center 45% intentionally open with turquoise water and sky, a calm area to frame a character added later. Bottom foreground is a clean pale honey-gold sandy shore with dappled palm shadows. Clean tactile shapes, charming miniature model feeling, rounded low poly illustration, soft global illumination, subtle ambient occlusion, warm sun high left, rich blues and celadon, joyful calm resort atmosphere. Strong silhouettes, very high quality professional casual 3D game art. Fully opaque edge-to-edge. This is the distant view ONLY. No people or characters, no kitchen, no tables, no counter, no kiosk, no stalls, no props in foreground, no awning, no signs, absolutely no text or UI, no logos, no borders.
```

The sunset view uses a second WebP generated by editing the daytime bay with the same tool. Collecting all six postcards unlocks it. The game renders portraits for each card using the original customer models. The sunset prompt follows.

```text
Use the provided original Mango Bay Kitchen image as the reference for a matching alternative sunset background plate in the same bright, polished stylized 3D game. Maintain the 16:9 landscape frame, exact camera and horizon, proportion, geometry and all object placements including the little striped sailboat to the left of center, distant rounded islands, soft clouds, palm leaves entering two top corners, beach at bottom and the headland cottages on the right. Change the TIME OF DAY to a glorious tropical sunset. The sun has moved low over the ocean into the gap just LEFT of the center of the frame, about 44 percent from the left, dipping into the water and casting an apricot-gold glitter path across reflective coral, violet and deep teal ripples. Peach and tangerine clouds with vivid pink edges rise into clear soft periwinkle and indigo sky, with a small handful of delicate first stars high above. Warm amber window lights and tiny golden light strings near the right-hand cottages. Long cool plum palm shadows and warm ambient light on the beach. Joyful, luminous family-friendly summer evening, high readability with gently colored silhouettes and a sense of depth. A stunning reward for a player. No people, characters, food, furniture, signs, text, graphics, UI, watermarks or frames. This is a distant backdrop. Do not add anything to the foreground.
```

## The escape series

[The Last Hour](games/escape-room-the-last-hour.html), [Stormglass House](games/stormglass-house-escape.html) and [Last Orbit](games/last-orbit-space-station-escape.html) each embed the Three.js r180 components they need, Space Grotesk and Barlow Condensed ExtraBold Italic. Their MIT and SIL Open Font License texts appear in each HTML file. The [series portrait](assets/escape-series.jpg) uses the three explorers and their companions on miniature 3D platforms. The cover and play images in [assets](assets/) come from the games themselves.

Tavi, Nell and Rue are original articulated figures built in code in `makeExplorer` using the owner’s style reference for proportions, hair and clothing. The clockwork swallow, Pip and Kite, the eleven rooms and all interactive displays were built from geometry, canvas drawings and SVG. No external 3D files or copies of the supplied illustration are loaded.

The Sound plugin supplied the workshop, coastal house and station soundscapes and game effects. Each page embeds an MP3 in `samples` with cue times in `clips`. The ambient region loops between verified sample times. Effects play once. The browser checks the bounds after decoding and suspends playback on pause, blur and page changes.

## Sound

The Sound plugin generated the effects and ambience for Reef Crown, Coast Shift and Powder Break, the short interface cues used by Word Fall and ROLL, and new recordings for Cozy Fit. Effects have short fades and use explicit start and duration values. The six 3D ambience loops were crossfaded before encoding. Their endpoints sit at quiet moments. The packed recordings carry a little extra audio on either side of each loop so the encoder and resampler see adjacent samples across the join. [The audio check](scripts/check-audio-clips.mjs) tests the decoded cues and renders each join in memory.

Cloud Putt, Moonhook, Copper Grove, Bento Band, Switchyard, Prism Post, Reef Rally, Honey Circuit, Ice Freight, Rune Vault, Glowpond, Skyline Lift and Reef Sort also use effects generated with Sound. Each HTML file includes a compact MP3 and a table of cue locations inside `fxBank`. The player checks those locations against the decoded buffer and releases the sound sources on mute or page exit. Sounds that were silent or unsuitable during review were left out.

Cozy Fit includes six wooden toy sounds and a hint cue in the `toyEffects` data block. Its optional 32-second instrumental track, *Wooden Path*, lives in `toyLoop`. Both are embedded in [the game page](games/cozy-fit-game/index.html) and the playback code is in [game.js](games/cozy-fit-game/game.js). Generated source recordings and private generation data are outside the website.

## Visuals

Game objects, characters, particles and lighting in the seven new Three.js games are drawn in real time. The cover images in [assets](assets/) use local renders of the games and their title art. The guide examples and the 3D challenge images are browser screenshots.

The built-in ImageGen tool generated the following two distant backgrounds. The optimized images are embedded as JPEG data in each file’s `skySource` constant. The games need no separate panorama downloads.

### Powder Break

[games/powder-break.html](games/powder-break.html) contains the alpine background. The snowball, track, ramps, trees and hazards are separate from it.

**Original image prompt**

```text
Use case: photorealistic-natural. Wide panorama, 2048 x 1024 landscape, to be used as the distant alpine vista in a three-dimensional snowboarding game. An exhilarating photographic view from high up in the snowy Alps across a massive glaciated valley with a dramatic jagged mountain range across the middle, sharp iconic sunlit snow peaks with craggy exposed blue rock, atmospheric depth and layers of frosted conifer forest in the blue haze across the lower quarter. Bright morning powder day, deep azure to pale blue gradient sky, wispy high cirrus, warm low sunlight and subtle sun starburst from the upper right. Shadows are blue. Clear contrast, natural colour, 35mm sports photography. Compose as a perfectly level uninterrupted distant backdrop, no near foreground slopes, no humans, no skiers, no equipment, no buildings or road. Blue sky occupies the top 40%, the tallest mountain summit is a little right of center, the mountains fill the lower 60% and descend into bluish white valley mist at the bottom. Edge to edge realistic landscape, no text or framing.
```

### Coast Shift

[games/coast-shift.html](games/coast-shift.html) contains the sunset background. The highway, car, moving traffic and palms are separate from it.

**Original image prompt**

```text
Use case: photorealistic-natural. Asset type: distant sky backdrop for a real-time 3D coastal driving game, very wide aspect 2:1, 2048 x 1024. Cinematic photo across a calm deep Pacific blue ocean looking out west toward a distant hazy coastline in the far right of the shot, no foreground. A glowing golden sun just above the horizon one third from the LEFT, with a bright golden glimmer path across the sea. A beautiful enormous sky takes up the top 70 percent of the composition, fading from deep petrol blue at the top to vivid apricot orange and blush near the horizon with glowing peach high-altitude long thin sunset clouds. Straight level ocean horizon at exactly 70% from top, sea across the bottom 30%. The only land is a distant layered silhouette of rocky purple coastline jutting into the ocean from the far right on the lower horizon. Dreamy late summer golden hour, vivid yet realistic. Absolutely no foreground objects, silhouettes in the sky, birds, roads, people, typography, borders, cars, boats, buildings, beaches or palm trees.
```
