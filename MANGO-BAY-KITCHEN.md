# Mango Bay Kitchen

[Play the game](games/mango-bay-kitchen.html) · [Game Hub](games/gameindex.html) · [Upload guide](UPLOAD-GUIDE.md)

A customer orders at a seaside café. You take over the worktop and prepare the food by hand. The meal goes back to the same customer, who pays for the dish and tips for accuracy. The first purchase changes the way the next dish plays.

![Timing a cut through a banana](assets/play-mango-bay-kitchen.jpg)

## The first shift

1. **Kai orders banana bites.** Peel with three downward strokes. Watch the marker travel up and down and cut four times inside the striped green band. Finish with banana, berries and honey. Uneven pieces still go on the plate.
2. **Nia orders orange juice.** Slice two times, twist the orange in alternating directions, then pour. Release inside the striped band. An early release lets you top up the glass. A spill lowers the rating.
3. **Bo orders a banana shake.** Apply what you learned, then pulse the mixer. Short bursts let the motor cool down and preserve the tip. Choose the next shift after reviewing your earnings.

Dragging on the food, holding the action button and keyboard controls all lead to the same rewards. Relaxed timing increases the target size and slows the timing challenges without reducing pay.

## Menu and progression

Each shift has three orders. A day advances in the game when the player chooses it. Players can return to the café, practice an unlocked recipe or continue their shift. Starting on day seven, each block of four days serves all 12 recipes in a changing order.

| Day | Dish | Stations | Base coins | Postcard |
| --- | --- | --- | ---: | --- |
| 1 | Banana bites | Peel → Slice → Garnish | 24 | Kai |
| 1 | Orange juice | Slice → Juice → Pour | 21 | Nia |
| 1 | Banana shake | Peel → Slice → Blend → Pour | 32 | Bo |
| 2 | Tomato toast | Slice → Flip → Garnish | 32 | Luz |
| 2 | Mango lassi | Peel → Slice → Blend → Pour | 38 | Asha |
| 3 | Berry pancakes | Whisk → Flip → Garnish | 36 | Finn |
| 3 | Apple parfait | Peel → Slice → Garnish | 33 | — |
| 4 | Garden omelette | Slice → Whisk → Flip → Garnish | 42 | — |
| 4 | Sunset cooler | Slice → Juice → Blend → Pour → Garnish | 42 | — |
| 5 | Banana pancakes | Peel → Slice → Whisk → Flip → Garnish | 49 | — |
| 5 | Mango salad | Peel → Slice → Slice → Garnish | 44 | — |
| 6 | Island bowl | Slice → Juice → Blend → Pour → Garnish | 54 | — |

- **The next order** gives immediate use to earned coins. The three starting dishes pay at least 77 coins in total.
- **The next shift** brings a bonus objective. Odd days reward a perfect streak, and even days reward total stars. The bonus is paid once on the shift report.
- **Postcards** come from three-star ratings on the six regulars’ favorite dishes. Each has a personal note. The sixth unlocks a sunset view, which players can change in Settings.
- **The Mango Crown** appears on the chef’s hat at 36 recipe stars.
- **Lunch Rush** unlocks on day two. It counts 90 seconds of active kitchen time. Players keep earnings from finished plates. Tickets, receipts and pauses stop the clock. Free play and Rush preserve the current shift position.

## How one order pays

Each action earns one, two or three points. The game averages each station’s marks, rounds the result to hundredths and averages the stations equally. Two stars start at 1.95 and three stars at 2.69. Every completed dish pays its base price. The tip combines precision and the longest perfect streak, up to seven extra coins for the streak.

A perfect plate of banana bites has ten actions. It pays **41 coins** including 24 for the dish, 12 for precision and 5 for the streak. A first knife upgrade leaves 16 coins. The next knife target spans 28% of the bar, up from 22%. The shift bonus is separate.

## Tool upgrades

| Equipment | Coins for levels 1 / 2 / 3 | Benefit | Starting value through level 3 |
| --- | ---: | --- | --- |
| Chef’s knife | 25 / 70 / 138 | Perfect band | 22% → 28% → 34% → 40% |
| Peeler | 26 / 73 / 143 | Stroke length | 42% → 36% → 30% → 24% |
| Citrus press | 30 / 84 / 165 | Twist distance | 38% → 33% → 28% → 23% |
| Mixer | 34 / 95 / 187 | Heat capacity | 100% → 130% → 160% → 190% |
| Skillet | 38 / 106 / 209 | Flip window | 25% → 32% → 39% → 46% |
| Pitcher | 37 / 104 / 204 | Pour window | 15% → 20% → 25% → 30% |
| Whisk | 34 / 95 / 187 | Stirring speed | 100% → 120% → 140% → 160% |

All 21 purchases cost 2,084 coins together. Shorter gestures help on the peeler and press. A wider target helps on the knife, skillet and pitcher. Each upgrade also changes the appearance of the 3D equipment. Coins have no cash value.

## How to evaluate the game

Watch a new player try the first shift. Can they tell why a slice is uneven, buy a tool with their first payment, see its effect and work out how to collect a postcard? Test the same steps on a small phone, on a keyboard and with audio muted. Check that leaving mid-order restores completed actions and that repeating a receipt never adds coins.

Advertising is disabled. The only prepared placement is a player choosing the next day after an eligible shift report. Orders, upgrades, postcards, Rush and free play stay uninterrupted. See the [advertising checklist](ADSENSE-READINESS.md) before any activation.

The [browser test](scripts/check-mango-bay.mjs) covers touch, real-time audio and pause, all recipes, all purchases, the two-tab save behavior, graphics fallback and simulated ad callbacks. The [asset notes](GAME-ASSETS.md) document the embedded music, effects, backgrounds, models, library and fonts.
