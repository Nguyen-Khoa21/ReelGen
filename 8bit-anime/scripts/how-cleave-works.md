# How Cleave Works

An 8-bit anatomy short in the approved style (STYLE_GUIDE_8BIT), with the same white-haired fighter and training hall as the Black Flash video. He takes a Cleave across the belly, the camera dives in, and reversed energy repairs the cut.

- **Length:** 30.83 s, 74 beats at 144 BPM, 925 frames at 30 fps (same as the final Black Flash)
- **Voice:** none. The script is the on-screen text plus sound
- **Injury:** one deep, clean cut across the belly, just above the navel. Skin, fat, fascia and muscle are cut. The gut is not
- **The idea:** Cleave adjusts to its target. Inside the body you see it happen: the black slash is thin through soft skin, then swells when it meets something tough.
- **The twist:** the hard part to repair is not the skin or the muscle. It is the fascia, the thin white sheet that holds the belly together.
- **Different from Black Flash:** that one crushed and cracked. This one has perfectly clean edges, no broken bone and a new body region.

---

## Cast and look

| | Look | Source |
|---|---|---|
| **Target** | The white-haired fighter, unchanged: spiky white hair, blue eyes, black tee, white trousers, side-on, facing right | Existing model in `blackflash_8bit/src/` |
| **Caster** | Spiky dusty-pink hair with dark red shadows, dark markings across the eyes, small red eyes, bare muscular chest, black bands on the shoulders and wrists, white baggy trousers with grey-blue folds, barefoot | `refs_cleave/caster.png` |
| **Slashes** | Solid black blades, needle-sharp at both ends and widest in the middle, with a thin pale-grey edge | `refs_cleave/slashes.png` |

**Caster placement.** He stands deeper in the hall on the right, full body, about 200 px tall. The target keeps his size and position in front. The caster is redrawn from scratch in our denser pixel style, not copied from the reference sprite.

**Slash set.** Five shapes from the reference, mixed in size and angle:

1. Long needle
2. Heavy blade with a wide middle
3. Blade with a four-point flare in the middle
4. Thin double line, hollow inside
5. One small curled hook

No glow, no colour, no lightning. They appear at full length in one frame, hold for 3–4 frames, then thin out to nothing.

| Part | Hexes |
|---|---|
| Slash core | `#0a0808` |
| Slash edge | `#c9ccd4`, 1 px, brighter `#f2f4f8` on the upper side. Over the dark void this edge is what makes it visible |
| Caster hair | `#c96f72 #9c3f48 #5e1f2c` |
| Caster skin | `#ecdcb4 #d58a68 #7c3f28` |
| Caster trousers | `#f4eef4 #a8a8ac #666a86` |

---

## On-screen script

Line 1 is white and line 2 is amber. One label at a time, each up for at least 1.6 s.

| In | Out | HUD | Label | Side | Points at |
|---|---|---|---|---|---|
| 3.33 | 3.69 | `◀◀ REWIND` | | | |
| 3.73 | 9.17 | `▶ SLOW` | | | |
| 3.78 | 5.40 | | CLEAVE / READS THE BODY | left | blade tip |
| 5.45 | 7.05 | | SKIN / GETS A LIGHT CUT | right | thin blade in the skin |
| 7.10 | 8.70 | | FASCIA / GETS A HEAVY CUT | left | swollen blade at the white sheet |
| 8.75 | 10.40 | | CURSED ENERGY / GUARDS THE GUT | right | blue line over the gut |
| 9.17 | 13.75 | `▶▶ MINUTES` | | | |
| 10.45 | 12.05 | | CUT MUSCLE / PULLS APART | left | muscle end |
| 12.10 | 13.73 | | REVERSED ENERGY / SPEEDS UP REPAIR | left | pale wavefront |
| 13.75 | 15.43 | `▶▶ HOURS` | | | |
| 13.78 | 15.81 | | CLOT / FILLS THE CUT | right | clot |
| 15.43 | 17.92 | `▶▶ DAY 3` | | | |
| 15.88 | 17.90 | | MACROPHAGES / EAT DEAD CELLS | left | feeding cell |
| 17.92 | 20.00 | `▶▶ WEEK 1` | | | |
| 17.95 | 19.98 | | SATELLITE CELLS / REGROW MUSCLE | right | fusing cell |
| 20.00 | 22.08 | `▶▶ WEEK 2` | | | |
| 20.05 | 22.05 | | NEW SKIN / CLOSES THE TOP | left | skin edge |
| 22.08 | 23.33 | `▶▶ WEEK 3` | | | |
| 22.12 | 24.50 | | FIBROBLASTS / SEW THE FASCIA | right | weaving cell |
| 23.33 | 24.58 | `▶▶ WEEK 6` | | | |
| 24.58 | 26.67 | `▶▶ MONTH 5` | | | |
| 24.63 | 26.60 | | COLLAGEN / PULLS TIGHT | left | fascia seam |
| 27.52 | 30.00 | `▶ 15 SECONDS` | | | |
| 27.72 | 29.95 | | NORMAL FASCIA / 80% BY MONTH 5 | right | fading line on the belly |

---

## Shot script

### 1. Hit (0.00–0.83), no text
**Frame 0:** the white-haired fighter fills the left, guard up. Behind him on the right, the caster has just flicked two fingers. Three black slashes already hang in the air between them.

- **0.30 `impact`:** one huge heavy blade crosses the belly from the right. The room freezes for 2 frames.
- **0.40 `volley`:** the whole slash set covers the hall at crossing angles, like the reference image. Paper screens, a wooden rack and the lantern's tassel are sliced with ruler-straight edges. Shallow nicks open on his sleeve.
- **0.72 `hold`:** every slash is gone. He is still standing. Only a hair-thin line shows across the shirt.

**Sound:** `schwing`, new `cleave`, new `volley`, then 3 frames of silence.

### 2. It opens (0.83–2.45), no text
- **0.83 `open`:** the line opens. The shirt parts in a straight slit and blood sheets out, down the white trousers and onto the floor.
- The cut halves of the screens slide apart and drop behind him.
- **2.03 `reticle`:** corner brackets lock onto the cut.

**Sound:** `spurt` on each beat over `pour`, `splat`, `lock`.

### 3. Dive (2.45–2.83)
Rolling crash zoom. The picture turns 90°, so a slash that came from the right now comes from the top.

**Sound:** `crash`.

### 4. Worst state and rewind (2.83–3.73)
Scanner wipe opens on the full damage: a straight-sided canyon through every layer down to the gut, brimming with blood. Then the tape runs back until the tissue is whole.

**Sound:** `wipe`, `rewind`. Music out.

### 5. The cut, slowly (3.73–9.17)
Camera locked. One low held note and a heartbeat.

- **4.17 `read`:** the black blade hangs above the skin, point down. A thin pale line runs from its tip down through the layers, and each layer lights up for a moment as it passes. Cleave is measuring.
- **5.42 `skin`:** the blade slides in, needle-thin. Skin and yellow fat part without a dent. No squash at all, unlike the fist.
- **7.08 `fascia`:** the tip stops on the white sheet. The sheet bows and holds. The middle of the blade **swells to three times its width**, and the sheet splits with a snap.
- **7.50 `muscle`:** the heavy blade drops through the red fibres in one stroke.
- **7.92 `artery`:** the small artery behind the muscle is cut.
- **8.75 `guard`:** a line of blue energy flares over the gut lining. The blade grinds on it, chips, and thins out to nothing.

**Sound:** new `scan`, `slice`, new `strain`, `snap`, `slice`, `snap`, new `clash`.

### 6. Emergency (9.17–12.08)
- **9.17 `bleed`:** the full groove drops on the first blood. It jets from the artery and climbs the canyon layer by layer until it spills over the skin.
- **10.42 `retract`:** the cut muscle ends shorten and pull away from each other. The gap gets wider in the middle than at the top. Under the blue line, the gut loops keep moving as if nothing happened.

**Sound:** `spurt` on each beat over `pour`, new `creak`.

### 7. Repair (12.08–26.67), one uncut shot

| Beat | Time | What happens | Sound |
|---|---|---|---|
| `reverse` | 12.08 | The blue line turns mint-white and pulses upward through the layers. Everything after this is on fast-forward | `invert` |
| `clot` | 13.75 | Platelets rush to the artery, fibrin zips straight across from wall to wall, and the flood sinks and darkens | `ticks`, `zips`, `settle` |
| `macro` | 15.83 | Neutrophils pass first, unlabelled. Amber macrophages walk down both walls, eating dead cells and clot. Camera pushes to ×1.3 | `blips`, `gulps` |
| `muscle` | 17.92 | Small teal cells wake on the cut ends, line up and fuse into new red strands. A thin pale scar stays between them | `strum` |
| `epi` | 20.00 | New skin walks in from both sides over the pink filling and meets. The scab breaks off | `rise`, `crunch` |
| `weave` | 22.08 | Camera slides down to the white sheet, which is **still open**. Fibroblasts cross the gap like needles, pulling loose, messy threads | `weave` |
| `tighten` | 24.58 | The messy threads turn, line up and pull flat. Camera pulls back to show every layer closed, with one pale seam | `weave`, `chime` |

### 8. Return (26.67–27.67)
Scanner wipe out, then the camera rolls upright as it pulls out to the hall. The HUD drops from `▶▶ MONTH 5` to `▶ 15 SECONDS`.

**Sound:** `wipe`, `pull`.

### 9. Punchline and loop (27.67–30.83)
- The shirt is still slit, but the belly behind it is whole. A pink line fades out. The blood on the floor is still wet.
- **28.33 `breath`:** he looks up and settles back into his guard.
- **29.17 `mend`:** the room's cuts dither closed.
- **30.00 `loop`:** the caster lifts two fingers again. The last frame becomes frame 0.

**Sound:** `chime`, `grow`, `schwing`.

---

## New things to build

**Cutaway layers** (270×480 grid, top to bottom, starting values)

| Rows | Layer | Look |
|---|---|---|
| 160–205 | Skin | Reuse epidermis and dermis |
| 205–255 | Fat | Two to three rows of yellow lobules |
| 255–266 | Fascia, front sheet | Tight white fibres with a pale blue shadow. The star of the video, so it must stand out |
| 266–338 | Belly muscle | Long red fibre bundles with pale seams |
| 338–346 | Artery | One small round red vessel behind the muscle |
| 346–353 | Fascia, back sheet | Thinner than the front one |
| 353–360 | Gut lining | Two pale 1-px lines |
| 360–480 | Gut | Pink loops with slow squeezing waves. Never cut |

**Also new:** the caster sprite with a two-finger flick, the five slash shapes, a slit version of the shirt, cleanly sliced room props, and the belly wound with blood on the white trousers.

**Reused:** the white-haired model, hall, blood, clot, macrophages, satellite cells, fibroblasts, labels, camera, scanner wipe and tape effect.

**New sounds** (pulse, triangle and noise only)

| Name | Recipe | Length |
|---|---|---|
| `cleave` | 2 frames of silence, a very short high noise tick, then triangle 180 → 40 Hz | 0.5 |
| `volley` | 9 fast high noise ticks at uneven gaps, panned across | 0.3 |
| `scan` | One soft pulse blip per layer, each lower than the last | 1.0 |
| `strain` | 25 % pulse bending up 90 → 160 Hz with a fast tremolo | 0.4 |
| `clash` | Metallic noise grind that fades as the blade thins | 0.4 |
| `creak` | Low pulse in slow uneven steps | 0.6 |

---

## Where this bends the style guide

1. **An attacker is visible (§11.6).** The guide shows accidents, not attackers. You asked for the caster, so he appears in the outside shots only. He never touches the target.
2. **Title names the move, not a medical injury (§17.1),** as with Black Flash.
3. **A deep belly cut is the heaviest injury so far.** The body stays in one piece, nothing falls out, and there is no pain acting.

The caster is a recognisable lookalike of a Jujutsu Kaisen character. The video never names him, and it uses no logos, original artwork or music from the series.

---

## Title, thumbnail, description

**Title:** How Cleave Works

**Thumbnail:** `INSIDE` in white, `CLEAVE` in amber, both at size 4. Top half: the belly at the moment of the cut, with the heavy black blade coming from above in the rolled view. Bottom half: the same blade carries straight on down through skin, fat, the white sheet and muscle, and stops on the blue line.

**Description:**

```text
What would Cleave do to your belly? Here is the cut, layer by layer, and the whole repair.

The slash reads the body and adjusts. Skin gets a light cut. Fascia, the tough sheet under the fat, gets a heavy one. Then a clot fills the cut, macrophages eat dead cells, satellite cells regrow muscle, new skin closes the top and fibroblasts sew the fascia.

The sorcerer needs 15 seconds. Normal fascia has about 80% of its strength back by month 5, and never quite all of it.

The slash is fiction from Jujutsu Kaisen. The healing steps are real, and times vary. This is not first aid. For a deep belly wound, call emergency services right away and never push anything back in.

#shorts #anatomy #pixelart
```

---

## Fact sheet

| Line | Real or fiction | Basis |
|---|---|---|
| CLEAVE READS THE BODY | Series lore | Cleave adjusts to the target's toughness and cursed energy, to cut it down in one hit |
| Light cut for skin, heavy cut for fascia | **Our reading** | The series adjusts to the whole target. Doing it layer by layer is our way to show it |
| Caster does not touch the target | **Our choice** | The sources I found do not settle whether Cleave needs touch |
| Many slashes at once | **Your reference** | In the lore one Cleave is enough, so only the big blade does the deep damage |
| CURSED ENERGY GUARDS THE GUT | **Our choice** | Gives a reason why he survives. The series does not show this |
| Layer order | Real | Standard anatomy above the navel. From general knowledge; no source page opened |
| CUT MUSCLE PULLS APART | Real | Cut muscle ends retract. From general knowledge; no source page opened |
| REVERSED ENERGY SPEEDS UP REPAIR | Lore, plus **our reading** | Same as the Black Flash video |
| MACROPHAGES, DAY 3 | Real | They follow the neutrophils and clear debris around days 2–4 |
| SATELLITE CELLS, WEEK 1 | Real | Active within a day; new fibre grows into the scar around days 5–6. Partly from animal studies |
| NEW SKIN, WEEK 2 | Real, typical | A stitched cut seals in days. An open one this deep would take longer and need surgery |
| FIBROBLASTS, WEEK 3–6 | Real | Fascia has about 20% of its strength at the end of the building phase (about 3 weeks) and 50% at 6 weeks |
| 80% BY MONTH 5 | Real | 80% at 20 weeks, and never fully back. These numbers are for fascia closed by a surgeon |
| 15 SECONDS | **Our joke** | Screen time from `reverse` (12.08) to the wipe out (26.67) |

**Opened (extracted summary):** [Abdominal wound closure review, Dove Press](https://www.dovepress.com/abdominal-wound-closure-current-perspectives-peer-reviewed-fulltext-article-OAS)

**Search excerpts only:** [Sukuna, fan wiki](https://jujutsu-kaisen.fandom.com/wiki/Sukuna) · [Sukuna, Villains wiki](https://villains.fandom.com/wiki/Ryomen_Sukuna) · [Sukuna's techniques, OtakusNotes](https://otakusnotes.com/sukunas-cursed-techniques/) · [Muscle regeneration after injury](https://pmc.ncbi.nlm.nih.gov/articles/PMC3940509/) · [Belly injuries, Global First Aid Reference Centre](https://www.globalfirstaidcentre.org/chest-and-abdomen-injuries/)

The two wiki pages and the muscle page refused to open, so check the lore lines against the series before publishing.
