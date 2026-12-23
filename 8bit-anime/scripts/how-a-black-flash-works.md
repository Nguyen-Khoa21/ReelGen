# How a Black Flash Works

An 8-bit anatomy short in the approved `demo_8bit/` style (STYLE_GUIDE_8BIT). Someone takes a Black Flash to the chest, the camera dives in, and reversed cursed energy repairs the damage.

- **Length:** 25.0 s, 60 beats at 144 BPM, 750 frames at 30 fps
- **Voice:** none. The script is the on-screen text plus sound (§11.1)
- **Injury:** front of the chest, off centre, over the lung. Split skin, torn muscle, cracked rib, bruised lung
- **The idea:** the fist hits first and the cursed energy hits a microsecond later. The slow replay pulls those two hits apart so you can finally see the gap.
- **The twist:** during the repair, the HUD counts the time a *normal* body would need, up to MONTH 6. Then we cut back outside and only 12 seconds have passed.

---

## On-screen script

Line 1 is white and line 2 is amber. Side is where the text sits; the leader line runs to the target.

| In | Out | HUD | Label | Side | Points at |
|---|---|---|---|---|---|
| 3.33 | 3.69 | `◀◀ REWIND` | | | |
| 3.73 | 4.58 | `▶ SLOW` | | | |
| 3.78 | 4.60 | | FIST / LANDS FIRST | left | knuckles |
| 4.58 | 5.83 | `▶ 1 MICROSECOND` | | | |
| 4.63 | 5.88 | | CURSED ENERGY / LANDS SECOND | right | blue energy front |
| 5.83 | 7.08 | `▶ SLOW` | | | |
| 5.93 | 7.00 | | BLACK FLASH / WARPS SPACE | left | bent layers |
| 6.30 | 7.05 | | RIB / CRACKS | right | crack tip |
| 7.08 | 8.10 | | LUNG LINING / STAYS SEALED | left | pleura |
| 7.08 | 10.00 | `▶▶ MINUTES` | | | |
| 7.55 | 8.75 | | AIR SACS / FILL WITH BLOOD | right | flooding sac |
| 8.80 | 10.00 | | REVERSED ENERGY / SPEEDS UP HEALING | left | pale wavefront |
| 10.00 | 11.25 | `▶▶ HOURS` | | | |
| 10.05 | 11.15 | | CLOT / SEALS THE VESSEL | right | torn vessel |
| 11.25 | 11.67 | `▶▶ DAY 1` | | | |
| 11.67 | 12.50 | `▶▶ DAY 3` | | | |
| 11.80 | 13.30 | | MACROPHAGES / CLEAR THE AIR SACS | left | feeding cell |
| 12.50 | 13.75 | `▶▶ DAY 5` | | | |
| 13.75 | 15.42 | `▶▶ WEEK 1` | | | |
| 13.85 | 15.25 | | SATELLITE CELLS / REBUILD MUSCLE | right | fusing cell |
| 15.42 | 17.50 | `▶▶ WEEK 2` | | | |
| 15.52 | 16.82 | | SOFT CALLUS / BRIDGES THE CRACK | left | callus |
| 16.35 | 17.45 | | NEW SKIN / CLOSES THE GAP | right | skin edge |
| 17.50 | 18.75 | `▶▶ WEEK 6` | | | |
| 17.60 | 19.00 | | OSTEOBLASTS / LAY NEW BONE | left | moving cell |
| 18.75 | 19.58 | `▶▶ WEEK 12` | | | |
| 19.58 | 20.83 | `▶▶ MONTH 6` | | | |
| 21.67 | 24.17 | `▶ 12 SECONDS` | | | |
| 22.08 | 24.00 | | NORMAL BODY / NEEDS MONTHS | left | fading mark |

---

## Shot script

"Layers" always means the cutaway. The beats are the numbers to put in `timeline.json`.

### 1. Hit (0.00–0.72)
**Frame 0:** side-on torso facing right, open teal jacket with gold and white trim, chest bare. A wrapped fist is already flying in from the right edge, trailing blue energy and black sparks. Setting: an empty training hall at dusk with wooden floor, paper screens and hanging lantern.

- **0.30 `impact`:** the fist lands. Chest dents, jacket snaps back, small cream impact bars.
- **0.40 `flash`:** the Black Flash. One 2-frame anime impact frame (flat black, cream and red only), then black lightning with a red rim forks across the chest and off the frame. The room bends toward the fist for 4 frames, then springs back. Paper screens tear.

**Sound:** `fall`, `hit`, 2 frames of total silence, then new `blackflash`.

### 2. Bloom and pour (0.72–2.45)
- **0.72 `pull`:** the fist leaves by the right edge. The skin has split where it landed.
- Blood jets on the beat, runs down the ribs and jacket hem, and hits the floor. Thin black sparks still crawl around the wound.
- **2.03 `reticle`:** corner brackets lock on.

**Sound:** `spurt` on each beat over `pour`, then `splat`, `lock`.

### 3. Dive (2.45–2.83)
Rolling crash zoom (§7.2). The picture turns 90° counter-clockwise as it accelerates, so the punch that came from the right now comes from the top. That matches the cutaway.

**Sound:** `crash`.

### 4. Worst state and rewind (2.83–3.73)
Scanner wipe opens on the wreck: skin open, muscle shredded, rib cracked, vessel spraying, air sacs red. Half a second to take it in. Then the tape runs backwards until everything is healthy.

**Sound:** `wipe`, `rewind`. Music out.

### 5. The two hits, slowly (3.73–7.08)
Camera locked. One held low note and a heartbeat.

- **4.17 `touch`:** knuckles press in from the top. Skin, fat and muscle squash. The rib flexes and **holds**. On its own, this is just a punch.
- **4.58 `energy`:** time almost stops. Blue energy slides down the frozen fist toward the skin.
- **5.83 `spark`:** contact. Blue turns black. Lightning forks down through every layer, and the layers bend like a lens around the strike line.
- **6.00 `split`:** skin and muscle tear along the bend.
- **6.25 `crack`:** a zigzag crosses the rib, with white star sparks.
- **6.42 `vesselCut`:** the vessel tucked under the rib snaps.
- **6.67 `lung`:** the shock ripples through the air sacs. Their walls tear, but the thin double line above them holds.

**Sound:** `descend`, `thud`, new `charge`, `blackflash`, `slice`, new `crack`, `snap`, new `ripple`.

### 6. Emergency (7.08–8.75)
**7.08 `bleed`:** the fist lifts away and the full groove drops on the first blood. It floods the split and domes over the skin on every beat. Below, air sacs fill one after another, like a row of lamps turning red.

**Sound:** `spurt` × 4 over `pour`, `bubbles` for the sacs.

### 7. Repair (8.75–20.83), one uncut shot

| Beat | Time | What happens | Sound |
|---|---|---|---|
| `reverse` | 8.75 | Last black sparks curl inward, flip to pale mint-white, and pulse outward through the layers. Everything after this runs in fast-forward | new `invert` |
| `clot` | 10.00 | Platelets rush in, fibrin zips across, the vessel closes. The flood sinks *because* the plug sets | `ticks`, `zips`, `settle` |
| `macro` | 11.67 | Neutrophils pass through first, unlabelled. Then amber macrophages climb from sac to sac, eating. Each cleared sac pops back to pale pink. Camera pushes to ×1.3 | `blips`, `gulps` |
| `muscle` | 13.75 | Small teal cells wake along the torn fibres, line up, and fuse into new red strands | new `strum` |
| `callus` | 15.42 | A pale rubbery plug swells around the crack and holds both ends still | `grow` |
| `epi` | 16.25 | Skin walks in from both sides and meets. The scab breaks off | `rise`, `crunch` |
| `bone` | 17.50 | Mint osteoblasts march over the callus and leave white bone behind. The crack disappears. Camera pulls back | `weave` in a lower pitch |
| `remodel` | 19.58 | The lump on the rib smooths flat. One calm second: every sac opens and closes together. A breath | `chime` |

### 8. Return (20.83–21.83)
Scanner wipe out. The camera rolls back upright as it pulls out to the frame-0 view. The HUD drops from `▶▶ MONTH 6` to `▶ 12 SECONDS`.

**Sound:** `wipe`, `pull`.

### 9. Punchline and loop (21.83–25.00)
- The pink mark fades to clean skin. The blood on the floor is **still wet**, which proves how little time has passed, then it dithers away.
- **22.50 `breath`:** the chest rises once.
- **24.17 `loop`:** a glint of blue at the right edge. The same fist comes in again and the last frame becomes frame 0.

**Sound:** `chime`, a soft `grow` on the breath, `fall`.

---

## New things to build

**Cutaway layers** (270×480 grid, top to bottom, starting values)

| Rows | Layer | Look |
|---|---|---|
| 168–222 | Skin | Reuse the sample's epidermis and dermis, thinner |
| 222–240 | Fat | One row of yellow lobules. Chest fat is thin here |
| 240–284 | Chest muscle | Long red fibre bundles with pale seams |
| 284–330 | Rib | White shell, spongy core, dark red marrow. Palette from §5.3 |
| 330–346 | Vein, artery, nerve | In that order, tucked under the rib |
| 346–358 | Muscle between the ribs | Thin, slanted fibres |
| 358–364 | Lung lining | Two pale 1-px lines with a dark gap |
| 364–480 | Lung | Round pink air sacs wrapped in capillaries. They breathe |

**Energy colours.** Blood stays crimson, so the lightning needs its own red.

| Energy | Hexes |
|---|---|
| Cursed | `#1b3f9c #3a7bff #9fd0ff` |
| Black Flash | core `#0a0808`, rim `#ff2a3c`, 1-px cream spark. In the dark void, the rim is what makes it visible |
| Reversed | `#8cf2d1 #f2fff7` |

**New sounds** (pulse, triangle and noise only)

| Name | Recipe | Length |
|---|---|---|
| `charge` | 12.5 % pulse climbing 200 → 1800 Hz with fast tremolo | 1.2 |
| `blackflash` | 2 frames of silence, then triangle 300 → 30 plus metallic noise in 5 stuttered bursts | 0.6 |
| `crack` | 6 irregular dry noise bursts, one per star spark | 0.3 |
| `ripple` | Triangle wobble 90 → 45 Hz | 0.4 |
| `invert` | `charge` played downward, a 1-beat gap, then a rising major arpeggio | 0.9 |
| `strum` | 8 quick plucked pulses, each slightly higher | 1.2 |

---

## Where this bends the style guide

1. **A fist instead of an accident (§11.6).** A Black Flash needs a punch. Only the fist is ever seen: no attacker, no face, no pain acting.
2. **One full-screen impact frame (§3).** The guide says never flash the frame. Anime impact frames are the signature of this move, so there is exactly one, for 2 frames, and it never strobes.
3. **Title names the move, not a medical injury (§17.1).** It is what people will search for.

Use the name of the move only. No Jujutsu Kaisen characters, uniforms, logos, artwork or music.

---

## Title, thumbnail, description

**Title:** How a Black Flash Works

**Thumbnail:** `INSIDE A` in white, `BLACK FLASH` in amber at size 3 (it is 11 letters, one too many for size 4). Top half: the chest with the fist entering from the top, using the rolled view. Bottom half: black lightning running straight down through the split, the cracked rib and the red air sacs.

**Description:**

```text
What would a Black Flash do to your chest? Here is the damage, layer by layer, and the whole repair.

The fist lands first. The cursed energy lands a microsecond later, and space warps. Skin splits, a rib cracks and air sacs fill with blood. Then reversed energy speeds up healing: a clot seals the vessel, macrophages clear the air sacs, satellite cells rebuild muscle, a soft callus bridges the crack and osteoblasts lay new bone.

The sorcerer needs 12 seconds. A normal body needs months to finish reshaping that rib.

The energy is fiction from Jujutsu Kaisen. The healing steps are real. This is not first aid. After a hard hit to the chest, call emergency services if breathing gets worse, pain gets worse or you cough up blood.

#shorts #anatomy #pixelart
```

---

## Fact sheet

| Line | Real or fiction | Basis |
|---|---|---|
| FIST LANDS FIRST, CURSED ENERGY LANDS SECOND, 1 MICROSECOND | Series lore | Black Flash happens when the energy follows the blow within 0.000001 s. A microsecond is the upper limit |
| BLACK FLASH WARPS SPACE | Series lore | Fan wikis describe a distortion in space and a hit raised to the power of 2.5 |
| Which tissues break | **Our choice** | The series does not give a medical breakdown. Skin, rib and lung damage is a plausible heavy blunt chest injury |
| LUNG LINING STAYS SEALED | **Our choice** | The crack does not shift, so nothing punctures the lining. A displaced rib could |
| AIR SACS FILL WITH BLOOD | Real | Lung bruising: blunt force tears air sacs and capillaries |
| REVERSED ENERGY SPEEDS UP HEALING | Lore, plus **our reading** | In the series, reversed (positive) energy heals flesh. Showing it as normal healing on fast-forward is our idea |
| MACROPHAGES, DAY 3–5 | Real | A bruised lung usually clears in about 3–10 days |
| SATELLITE CELLS, WEEK 1 | Real | Muscle stem cells divide around days 2–3; new fibres appear around days 4–7. Much of this comes from animal studies |
| SOFT CALLUS, WEEK 2 | Real | Weeks 2–3 (AO Trauma) |
| OSTEOBLASTS, WEEK 6–12 | Real | Hard callus, weeks 3–12 (AO Trauma) |
| NORMAL BODY NEEDS MONTHS | Real | Bone reshaping takes months to years. The NHS says broken ribs typically heal in 2–6 weeks, so this line is about the *full* repair, not the pain |
| 12 SECONDS | **Our joke** | Screen time from `reverse` (8.75) to the wipe out (20.83). Not a number from the series |

**Sources:** [Black Flash, fan wiki](https://xenonpersonalproject.fandom.com/wiki/Black_Flash_(Jujutsu_Kaisen)) · [Reverse Cursed Technique, fan wiki](https://jujutsu-kaisenn.fandom.com/wiki/Reverse_Cursed_Technique) · [AO Trauma, bone healing](https://media.aofoundation.org/trauma/-/media/project/aocd/aotrauma/documents/competency-based-education/6orphandoutenglishbone-anatomy-and-healing.pdf?rev=9567d1a158424a70acf74bf1cf596bf4) · [Pulmonary contusion overview](https://www.clinician.com/blogs/clinicians/overview-of-pulmonary-contusion) · [Pulmonary contusion review](https://link.springer.com/article/10.1007/s00268-010-0599-9) · [Muscle stem cells review](https://genesdev.cshlp.org/content/20/13/1692.full.html) · [Chest wall layers](https://easyanatomylab.com/human-anatomy/chest-anatomy) · [NHS, broken ribs](https://www.nhs.uk/conditions/broken-or-bruised-ribs/)

Only the NHS page was opened (as an extracted summary). The rest were read as search summaries, so open them before publishing.
