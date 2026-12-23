# The Man Who Shipped Ice to the Tropics

A 60-second Ink Stickmen short (STYLE_GUIDE §10, STYLE_PLAYBOOK §8). The events are documented; the staging is ours, and the fact sheet says which is which.

- **Length:** 243 words, 63.2 s with the end hold; 30 shots.
- **Setting:** Boston, Martinique and Calcutta, 1806–1833.
- **Voice:** Jason, warm American (see Voice below).

---

## Plain script (for captions and reading)

> In 1806, this man filled a ship with ice, and sailed it to the tropics. You see, every winter, the ponds around Boston froze solid, and all that ice was free. Frederic Tudor was twenty-two, and he figured somebody in the Caribbean must be hot. So he bought a ship, stacked a hundred and thirty tons of frozen pond inside, and covered it in hay.
>
> "No joke," the Boston paper wrote. "We hope this will not prove a slippery speculation."
>
> Three weeks later, he reached Martinique... and most of the ice was still ice. But the island had no icehouse. So he sold it by the pound, while the rest of it dripped through the floor. He lost four thousand dollars. He tried again, and went broke. He tried again, and went to debtors' prison. And in 1815, with the sheriff chasing him down the wharf... he sailed again.
>
> But how do you keep ice frozen in the tropics? Well, with garbage. Sawmills were throwing away their sawdust. Pack it around the blocks, and it traps the air, so the heat can't get through. Cut the ice square, stack it tight, and the whole pile turns into one giant ice cube.
>
> In 1833, he sent a ship to India. Four months at sea, across the equator twice. And when they opened the hold... a hundred tons of Boston pond were still frozen. The newspaper was right about one thing. It was no joke.

---

## ElevenLabs v4 prompt (paste as-is)

```
In 1806, this man filled a ship with ice, and sailed it to the tropics. You see, every winter, the ponds around Boston froze solid, and all that ice was free. Frederic Tudor was twenty-two, and he figured somebody in the Caribbean must be hot. So he bought a ship, stacked a hundred and thirty tons of frozen pond inside, and covered it in hay.
[mocking] "No joke," the Boston paper wrote. "We hope this will not prove a slippery speculation."
Three weeks later, he reached Martinique... and most of the ice was still ice. [serious] But the island had no icehouse. So he sold it by the pound, while the rest of it dripped through the floor. He lost four thousand dollars. He tried again, and went broke. He tried again, and went to debtors' prison. And in 1815, with the sheriff chasing him down the wharf... he sailed again.
[curious] But how do you keep ice frozen in the tropics? Well, with garbage. Sawmills were throwing away their sawdust. Pack it around the blocks, and it traps the air, so the heat can't get through. Cut the ice square, stack it tight, and the whole pile turns into one giant ice cube.
In 1833, he sent a ship to India. Four months at sea, across the equator twice. And when they opened the hold... a hundred tons of Boston pond were still frozen. [knowing, satisfied] The newspaper was right about one thing. It was no joke.
```

---

## Beat map

Times are real: they come from `films/ice-king/words.json` after the VO edit.

| # | Beat (§10.2) | Words | Time | Line opens with |
|---|---|---|---|---|
| 1 | Paradox hook | 15 | 0.0–4.0 | "In 1806, this man filled…" |
| 2 | "You see," context | 16 | 4.0–8.5 | "You see, every winter, the…" |
| 3 | The man and the plan | 34 | 8.5–16.6 | "Frederic Tudor was twenty-two, and…" |
| 4 | Quoted mockery | 15 | 16.6–21.2 | ""No joke," the Boston paper…" |
| 5 | False victory, then failure | 41 | 21.2–31.1 | "Three weeks later, he reached…" |
| 6 | Escalation triplet | 28 | 31.1–38.4 | "He tried again, and went…" |
| 7 | Question pivot + mechanism | 52 | 38.4–51.2 | "But how do you keep…" |
| 8 | The proof | 31 | 51.2–59.9 | "In 1833, he sent a…" |
| 9 | Button (the quote comes back) | 11 | 59.9–63.2 | "The newspaper was right about…" |

---

## Shot table

Pictures and cameras are taken from `films/ice-king/src/shots.js`. Each shot starts 2 frames before its cue phrase.

| Shot | Start | Cue phrase | Picture | Camera |
|---|---|---|---|---|
| S1a | 0.00 | (frame 0) | Boston wharf. Tudor holds up a block of ice while the cutters stare. | Slow push, FOV 52→50 |
| S1b | 2.52 (dissolve 8f) | “and sailed it” | A brig stacked with ice sails past a palm island. | Slow push and rise |
| S2a | 3.96 (dissolve 6f) | “You see” | A frozen pond with a channel cut in it; cutters sawing, a kid skating. | Push |
| S2b | 6.90 | “and all that ice” | Sign: POND ICE / FREE. Tudor holds a chunk. | Push |
| S2c | 8.46 | “Frederic Tudor” | Tudor with a thought bubble of a sweating man. | Push |
| S3a | 12.06 | “So he bought” | SHIP FOR SALE gets stamped SOLD. | Push |
| S3b | 12.84 | “stacked a hundred” | The hold fills with blocks. Sign: 130 TONS OF POND. | Crane up |
| S3c | 15.53 | “and covered it” | Tudor pitchforks hay over the ice. | Push |
| S4a | 16.57 | “No joke” | Low close-up of the editor laughing over his gazette. | Low, 0.85 m, FOV 56 |
| S4b | 18.45 | “We hope this” | The editor and two Bostonians laugh together. | Slow push |
| S5a | 21.21 (dissolve 8f) | “Three weeks later” | The brig nears Martinique. | Truck and rise |
| S5b | 23.10 | “and most of the ice” | In the hold, an ice block is still intact. | Push |
| S6a | 24.95 | “But the island” | An empty plot. Sign: NO ICEHOUSE. | Push |
| S6b | 26.59 | “So he sold” | Stall: ICE BY THE POUND. Islanders hold chunks. | Push |
| S6c | 27.86 | “while the rest” | Cutaway under the floor: the ice shrinks, water drips, a bucket floats. | Pedestal down |
| S6d | 29.41 | “He lost” | LOST $4,000. Tudor turns his pockets inside out. | Push |
| S7a | 31.11 | “He tried again” | Ledger insert, stamped BROKE. | Insert |
| S7b | 32.55 | “He tried again” | Bars slam shut. Sign: DEBTORS' PRISON. | Short beat on the slam |
| S7c | 34.61 (dissolve 8f) | “And in 1815” | The sheriff chases Tudor along the wharf with an unpaid warrant. | Truck right |
| S7d | 37.59 | “he sailed again” | The ship slips away while the sheriff waves the warrant. | Pull back |
| S8a | 38.44 (dissolve 8f) | “But how do you” | A block melts under a grinning sun, beside a thermometer. | Push |
| S8b | 40.72 | “Well” | A sawmill. The miller shovels a heap marked SAWDUST / TRASH. | Pull back |
| S8c | 43.75 | “Pack it around” | Cutaway: sawdust pours around the blocks, air pockets show, heat arrows bounce off. | Mechanism diagram |
| S8d | 46.96 | “Cut the ice square” | The blocks slam together into 1 GIANT ICE CUBE. | Slow pull |
| S9a | 51.25 (dissolve 8f) | “In 1833” | A painted map. A toy ship leaves Boston. | Crane up |
| S9b | 53.60 | “Four months” | The route crosses the EQUATOR twice and ends at CALCUTTA. | Truck |
| S10a | 56.13 | “And when they opened” | The hatch opens. Cold mist rolls out over three amazed onlookers. | Push |
| S10b | 57.20 (dissolve 6f) | “a hundred tons” | A mountain of ice. Sign: 100 TONS STILL ICE. | Crane and pull back |
| S11a | 59.95 | “The newspaper” | The editor's face falls as he holds the old gazette. | Push |
| S11b | 61.55 | “It was no joke” | Low hero shot: Tudor with an iced drink, ice loading behind him. | Slow pull |

**New world kit:**
- Places: Boston wharf and brig, open sea and island, frozen pond, ship's hold, press room, Martinique plot and stall, under-floor cutaway, ledger room, debtors' prison, melting stage, sawmill, packed-hold section, Boston–Calcutta map, Calcutta quay with hatch and ice mountain
- Puppets: Tudor, the editor, the sheriff, ice cutters, islanders, the three onlookers in Calcutta

**Sound:** `films/ice-king/sfx_cues.py` has 84 effects. The last bed ends just before S11b, so "It was no joke" plays with no effects.

---

## Voice

**Jason** (`FmtiHEcHpocK7YiZwa46`), a warm American voice, for a Boston story told as a tall tale that turns out true.

- Model `eleven_v4`, two takes. Take 1 is used; its transcript matches the script word for word.
- Music: `eleven_music_v2_5`, sea-shanty folk at 112 BPM.
- Credits for both films together: 3,729 (speech 2,746, music 983).

---

## Fact sheet (what each line rests on)

Status: **S** = page read or its text searched; **1** = one source only; **N** = search snippet, page not read in full; **K** = my own knowledge, not looked up; **X** = invented or simplified for the film.

| Line | Status | Basis |
|---|---|---|
| 1806, a ship of ice to the tropics | S | The brig *Favorite* left Boston for Martinique in February 1806. Most sources say February 10; HUB History and one blog say February 13. |
| Twenty-two | S | Born September 4, 1783 (Wikipedia), so 22 in February 1806. |
| Ponds froze, and the ice was free | S | Wikipedia: the ice was free except for the labor of cutting it. The film leaves the labor cost out. |
| He bought a ship | 1 | $4,750, from one secondary source. The price is not in the script. |
| A hundred and thirty tons | S | The usual figure. One source says about 180. |
| Covered in hay | S | Hay for the 1806 voyage; sawdust came later. |
| "No joke… slippery speculation" | S | Boston Gazette, shortened. In full it opens "No joke. A vessel has cleared…". The paper was assuring readers that the story was real. |
| The editor laughing | X | No source describes the editor. The laughing face is staging. |
| Three weeks; most of the ice survived | S | Arrived about March 5–7, 1806. |
| No icehouse; sold in small amounts | S | Documented. "By the pound" is the film's wording for small amounts. |
| Dripped through the floor | X | The melting is documented; the floor is staging. |
| Lost four thousand dollars | S | Sources give about $4,000 to $4,500. |
| Tried again, went broke | X | A compression of years of debt. Wikipedia says he made his first profits in 1810, which the film skips. The ledger figures and the BROKE stamp are invented. |
| Debtors' prison | S | 1812–1813 in most accounts. One blog counts three jailings between 1809 and 1813. |
| 1815, the sheriff on the wharf | S | He sailed for Havana on November 1, 1815, "pursued by sheriffs to the very wharf". The chase is built from that one quoted line. |
| Sawdust was garbage | S | Wikipedia: a free waste product of the lumber industry. |
| Trapped air blocks the heat | K | Standard physics of loose insulation. Not looked up for this film. |
| Square blocks, stacked tight | S | Wikipedia: blocks stacked "like well-fitted masonry". "One giant ice cube" is our image. |
| 1833, India, four months, equator twice | S | The *Tuscany* left May 12, 1833 with 180 tons and reached Calcutta on September 13. |
| A hundred tons still frozen | S | About 100 of the 180 tons. |
| Tudor in the last shot | X | He stayed in Boston and did not sail to Calcutta. S11b must not read as India. |

**Sources**

- https://en.wikipedia.org/wiki/Frederic_Tudor
- https://en.wikipedia.org/wiki/Ice_trade
- https://hubhistory.com/episodes/the-ice-king-of-boston-episode-211/
- https://charlestownbridge.com/2020/09/16/historic-houses-of-the-month-frederic-tudor-and-charlestowns-ice-trade/
- https://investoramnesia.com/2024/02/28/breaking-the-ice/
- https://athirstforfirsts.co.uk/post/first-ice-sold-worldwide
- Fox News article on Tudor (secondary)

---

## Notes

- All sources are secondary. The 1806 Gazette and Tudor's own papers were not read.
- The script puts the sawdust explanation after 1815, but no source dates the switch from hay exactly.
- The 1833 hold carried 180 tons at departure. The script gives only the 100 that arrived, so the loss of about 80 tons is not mentioned.
