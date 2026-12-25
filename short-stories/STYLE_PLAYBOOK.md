# Ink Stickmen · Sunlit Stylized: Production Playbook

This is the full recipe for the look, sound and pipeline of the reference build **"The White Roof"** ([demo/render/out.mp4](demo/render/out.mp4)). Follow it and a new short comes out in exactly the same style.

Everything for the channel "Short Stories" is in `short-stories/`. All paths in this file start from there.

- [STYLE_GUIDE.md](STYLE_GUIDE.md) is the *why*: style DNA decoded from the reference shorts.
- This file is the *how*: the concrete numbers, code, voice, mix and checks that produced the finished clip.

Where the two disagree, this file wins for this style. It records what was built and verified.

---

## 0. How to use this file

**You (the creator):** hand over a script, or just a topic and a target length (10 s / 30 s / 60 s). That's all. Optional extras:
- a tone word ("folksy", "documentary", "spooky")
- a voice preference
- "no music"

**Claude (the producer):** follow the runbook in §15 top to bottom:
1. Write or tighten the script (§8).
2. Pick the voice (§9).
3. Generate VO, then Scribe, then post (§10).
4. Generate the music bed (§11).
5. Build sets and cast (§5–6).
6. Shot-list and animate (§7).
7. Captions (§12), render and export (§13).
8. Review (§14).
9. Make the cover, title and description (§17), then hand over.

Don't skip §14 or §17.

---

## 1. Reference build at a glance

| | |
|---|---|
| Story | *A farmer painted his whole roof white, in the middle of summer. The town laughed. "Paint's for fences, not roofs!" But that August, every house in town baked like an oven. Except his.* |
| Length | 335 frames, 11.167 s at 30 fps, 1080 × 1920 |
| Words | 33 words, spoken 0.00 → 10.72 s, plus a 0.45 s tail |
| Shots | 7 shots: 1 crane, 1 insert, 3 dissolves (8 f, 8 f, 6 f), the rest hard cuts |
| Voice | ElevenLabs "Nav – Warm, Southern, Storyteller", `eleven_v4` |
| Music | ElevenLabs Music `eleven_music_v2_5`: comedic country-folk pizzicato and banjo |
| Loudness | mix −14.5 LUFS integrated, −1.5 dBTP |
| File | H.264 CRF 16 + AAC 192k, 17 MB |

**Source:** everything is in [demo/](demo/).

| File | What it holds |
|---|---|
| [src/main.js](demo/src/main.js) | renderer, presets, shot list, post-processing |
| [src/puppets.js](demo/src/puppets.js) | stickman rig |
| [src/world.js](demo/src/world.js) | painted world kit |
| [build_vo.py](demo/build_vo.py) | VO edit and word timing |
| [make_words.py](demo/make_words.py) | script text and captions |
| [mix_music.py](demo/mix_music.py) | music bed mix |
| [render.py](demo/render.py) | frame capture |
| [sheet.py](demo/sheet.py) | contact sheets |

For a new film, **copy `demo/` to a new folder** (e.g. `films/<slug>/`) and edit there. Keep `demo/` as the frozen reference. It is the only English film code kept in the project: once a film is finished, its video goes to `videos/` and its code is deleted (§18).

---

## 2. The look in one screen

1. **Flat paper stickmen in a fully lit, painted 3D world.** The clash is the style.
2. **Sunlit Stylized:**
   - saturated cobalt sky with a gradient
   - red, orange and gold striped mesas
   - teal, mustard, brick and periwinkle clapboard houses
   - rust corrugated roofs
   - big hard sun shadows
3. **Characters are never shaded.** They only take the scene's tint (`setTint`), and they cast shadows.
4. **The camera always moves**: one eased move per shot.
5. **Every noun gets a picture.** "Roof" shows a roof; "August" shows the calendar; "baked like an oven" shows roofs glowing on a heat ramp.
6. **The joke lives in diegetic text**: "HANK'S HARDWARE / FENCE PAINT 5¢", the AUGUST calendar, a °F thermometer, a paint bucket labelled WHITE.
7. **Heat is a colour ramp** (black → violet → magenta → orange → yellow) on the emissive channel of whatever is "suffering".
8. **Frame 0 is a composed, lit poster frame. Word 0 lands on frame 0. The film ends on the payoff word.**

---

## 3. Format and render spec

| Setting | Value |
|---|---|
| Canvas | 1080 × 1920, `setPixelRatio(1)`, rendered internally at full size; the Playwright viewport is only 300 × 520 |
| FPS | 30, fully deterministic: `window.renderFrame(n)` with `t = n/30`, no clocks |
| Tone map | `NeutralToneMapping`, exposure 1.0, sRGB output |
| Shadows | `PCFSoftShadowMap`, 4096² map, bias −0.0005, normalBias 0.02 |
| Shadow fitting | `fitShadow(cx, cy, cz, R)` per shot: the ortho frustum is fitted to the action, R ≈ 6 (insert) to 34 (extreme wide) |
| Camera | `PerspectiveCamera(46, 9/16, 0.05, 1200)`, FOV set per shot |
| Fog | `THREE.Fog`, near 60 → far 420 (day) |
| AA | MSAA 4× on HalfFloat composer targets; `alphaToCoverage` on puppet cut-outs |
| Safe zones | Faces in the top 62 %. The caption band (64–76 %, centred y = 1345) must never cover a face or key prop. The bottom 14 % gets no key action. |

---

## 4. Colour, light and grade

### 4.1 Lighting rig (constant)
- **Sun:** `DirectionalLight('#FFF4E0', 3.2)`, direction `(0.45, 0.82, 0.36)` normalised. Re-aimed per shot by `fitShadow`.
- **Fill:** `HemisphereLight('#BFD9FF', '#C98B5A', 0.9)`.
- **Sky:** a dome shader (top/bottom colours) that follows the camera.
- **Sun disc:** an emissive disc (`#FFF6D8` × 4) plus a ray-burst card rotating at 0.06 rad/s. Placed at (80, 92, −170), scale 20, facing the camera.
  - It is placed for composition, not to match the light direction exactly.

### 4.2 Presets (lerped with `applyPreset(k)`, where k: 0 = day, 1 = heat)

| Key | `day` | `heat` |
|---|---|---|
| sky top / bottom | `#2F6FE0` / `#BFE0FF` | `#4F86E0` / `#FFE3B5` |
| sun colour / intensity | `#FFF4E0` / 3.2 | `#FFE6C0` / 3.7 |
| hemi sky / ground / intensity | `#BFD9FF` / `#C98B5A` / 0.9 | `#FFE2B8` / `#C9703A` / 1.0 |
| fog colour / near / far | `#CFE3FF` / 60 / 420 | `#F3D9B4` / 80 / 420 |
| bloom strength | 0.22 | 0.45 |
| character tint × gain | `#FFFFFF` × 0.86 | `#FFF0DC` × 0.84 |
| shadow lift hue | `#3A3A80` (violet-blue) | `#5A2A1A` (warm brown) |
| vignette | 0.22 | 0.30 |

- **Story mood = preset position.**
  - In the reference, k runs 0 (hook) → 0.08 (summer crane) → 0.05 (ridicule) → 0.35→1 over the "August" insert → 1 (consequence and payoff).
  - The lighting change *is* the time skip.
- **Other moods:** add presets in the same table shape, taking colours from STYLE_GUIDE §5:
  - `golden_sunset` for exile or reflection
  - `moon_night` (with one warm practical) for menace
  - `desert_noon_heat` for consequence
  - Always lerp between neighbours; never pop.
- The character tint gain stays around 0.84–0.86 so the white heads don't clip under bloom.

### 4.3 Post chain (per composer)
`RenderPass → UnrealBloomPass(strength by preset, radius 0.6, threshold 0.85) → GradeShader → (MixShader crossfade) → OutputPass`

GradeShader steps:
1. Saturation 1.12.
2. Lift: `c += lift·(1−c)`, with lift = preset hue × 0.12 (≈ +0.03).
3. Elliptical vignette (preset value, smoothstep 0.45 → 1.15).
4. Hashed grain at 0.025, re-seeded per frame (`seed = n·7.13 mod 97`).

The only true black in frame is character ink `#141414`.

### 4.4 Heat ramp
```js
HEAT = ['#000000', '#6A2BD9', '#E83FB4', '#FF9A2E', '#FFE45C']   // world.js
setHeat(material, k)   // k 0..1 → emissive colour along the ramp, intensity 0 → 2.2
```
- Used on the rust roofs (`world.roofHot`) with heat wisps (sprites, `world.setWisps(k, t)`).
- Reuse it for anything overheating, overloaded or "about to blow".

---

## 5. Characters: flat ink stickmen ([puppets.js](demo/src/puppets.js))

### 5.1 Construction (metres; `scale` multiplies all)

| Part | Spec |
|---|---|
| Ink | `#141414`. Outline 0.016 m (≈ 3.2 % of the head), round joins. |
| Head | 0.5 m wobbly superellipse plane, fill `#FBF8F1`. Centre at y ≈ 1.29 (`headG` at 1.07 + 0.22). |
| Face | Separate plane in front of the head; texture swapped per expression (cached). |
| Body | 0.36 × 0.70 capsule (superellipse n 2.5, taper 0.07). Flat costume fill plus **at most 2 details**. |
| Legs | Ink strips 0.43 long × 0.024 wide; oval ink shoes |
| Arms | Upper 0.22 + lower 0.21, 0.024 wide; a `hand` group at the wrist for props |
| Hat | 0.9 m square plane on the head group |
| Material | `MeshBasicMaterial`, `alphaTest 0.5`, `alphaToCoverage`, DoubleSide, `castShadow` on, `receiveShadow` off |
| Facing | `billboard(P, camera)`: a cylindrical billboard (yaw only, stays upright) |
| Light | `setTint(P, hex, gain)` is the **only** way light touches a character |

Character scales: adult 1.0, woman 0.95, kid 0.72, stocky shopkeeper 1.05.

### 5.2 Costume library (`bodyTexture(kind)`)

| kind | Look | Colours |
|---|---|---|
| `farmer` | cream shirt, denim overalls with bib and straps, gold buttons, red bandana | `#F1E4C6`, `#3D6DB8`, `#2D528F`, `#E0A93A`, `#D7262E` |
| `woman` | green dress, white V collar, gold belt | `#3FA06A`, `#FFFFFF`, `#E0A93A` |
| `kid` | yellow tee with a red stripe, brown shorts | `#F2C230`, `#D7262E`, `#8A5A3A` |
| `shopkeeper` | maroon shirt, cream apron with pocket and pencil | `#8E2F3A`, `#FBF6EC`, `#E0A93A` |

**New kinds:** add a `case` with one flat fill and ≤ 2 details from this palette:
- red `#D7262E`
- gold `#E0A93A`
- denim `#3D6DB8`
- green `#3FA06A`
- yellow `#F2C230`
- maroon `#8E2F3A`
- cream `#F1E4C6`

The hero always wears a cool colour (blue) against the warm world. The antagonist wears a warm, dark colour.

### 5.3 Hats (`hatTexture`)
- `straw`: a straw hat with a red band (the hero)
- `bun`: a brown hair bun with a gold pin
- `cap`: a red ball cap
- `bald`: grey side tufts

Optional `mustache: true` (brown handlebar) for the authority or antagonist.

### 5.4 Expressions (`faceTexture`)

| Expression | Face | When to use it |
|---|---|---|
| `neutral` | dot eyes, flat mouth | |
| `blink` | auto-inserted every 2.7–3.9 s, 2 frames, on neutral or smug only | |
| `content` | small closed smile | hero at work |
| `happy` | big smile | hero lands a beat |
| `laugh` | arc eyes, open D-mouth, blue tear drops | crowd ridicule |
| `smug` / `smugTalk` | half-lid smirk / talking smirk | mockery line |
| `worried` | sweat drop | crowd at the consequence |
| `cool` | dark sunglasses with white glint | hero's payoff |

**Rule:** the face changes **on the cue word**, never between words.

### 5.5 Pose and animation API (`P.pose`, all optional)
```js
{ walk: steps/s, armL/armR: deg (0 = hanging, + = raised outward), elbowL/elbowR: deg,
  lean: deg (pitch toward camera), tilt: deg (head roll), laugh: bool, talk: bool,
  expr, exprTalk, blink: bool, hitAt: seconds }
```
Built-in motion:

| Motion | Spec |
|---|---|
| Breathe | 1.2 % at 0.5 Hz |
| Idle head sway | 2° at 0.3 Hz |
| Walk | legs ±22°, 2 cm bob, arm swing 18° |
| Laugh | head shake 6° at 6 Hz, bounce at 3 Hz |
| Talk | mouth flaps between `expr` and `exprTalk` at 7 Hz, head nod 3° at 3.5 Hz |
| `hitAt` | a **3-frame squash** (sy 0.94, sx 1.04) on the stressed word ("white", "laughed", "roofs!", "his.") |

- **Props:** `P.holdProp('roller' | 'lemonade', side, {w, h, x, y})` attaches a flat cut-out to the hand.
  - Use `counter(prop, arm, elbow, side, extra)` to keep it upright whatever the arm angle.
  - New props: add a canvas drawing in `propTexture`. Flat fill, ink outline, ≤ 3 colours.
- **Mockery pose:** `lean: 15, tilt: -5`, one hand on the hip (`armR 20, elbowR 85`), the other gesturing (`armL ~70 ± 8·sin`).
- **Payoff pose:** `lean 6, tilt 5`, prop raised (`armR 35, elbowR 100`), `blink: false`, `cool` face.

---

## 6. World kit ([world.js](demo/src/world.js))

### 6.1 Materials: everything painted
- **Canvas textures with "dab" noise:** hundreds of soft ellipses varying ±10 % in value over a base colour (`paint()`).
- **Painted texture helpers:**
  - `plankTexture` (clapboard, deck)
  - `corrugated` (roofs, awning)
  - sand ground `#D9A877`
  - street `#C48E62`
- `MeshStandardMaterial`, roughness 0.4–0.95. Metal only on the ridge cap, door knob, bucket and water-tower cone.
- **Mesas:** stacked geometry with **vertex-colour strata**, bands `#8E2F3A #C9452B #E3772F #F2A54A #D9653A #B23A33`.
- **Sky:** a gradient dome. Puffy cloud cards are optional.

### 6.2 Set pieces available

| Function / object | Notes |
|---|---|
| `house(scene, {x, z, rotY, W, D, h, wall, roofMat, door})` | gable house: cream trim `#F4EAD6`, blue glass windows `#2B3F7A`, brick chimney `#A8452E`, metal ridge |
| Street walls | `#E3B23C #C9452B #6E8FD0 #B98B5E #D9653A #7FB07A`; hero house teal `#2F9C8C` with a red door |
| Roofs | `roofRust` (`#8E3A32`), `roofHot` (rust plus emissive map, for the heat ramp), `roofWhite` (`#F4F1EA`). `world.setPaint(p)` sweeps the white paint edge across the hero roof. |
| Shop | false-front plank shop, red corrugated awning, deck, blue door, `signTexture` header |
| Insert board | wooden board holding a calendar (`AUGUST`, a red circle on the date) and a °F thermometer. `world.setMercury(°F)` moves the mercury, aligned to the ticks. |
| Props | paint bucket (label WHITE), water tower, cacti, picket fence, heat wisps |
| `signTexture(lines, {w, h, bg, fg, border, font})` | auto-fits text; defaults: cream `#F3E2B8`, oxblood `#7A2A1E`, Arial Black; accent blue `#1E4FD6` |

Helpers:
- `world.roofY(z)`: the roof height at depth z, for standing puppets on roofs.
- `world.hero.ow`: the roof width.

### 6.3 Rules learned the hard way
- **No coplanar overlapping planes.** The calendar and the thermometer plate sat at the same z and overlapped by 4 cm, which caused z-fighting shimmer. Separate them in space (≥ 1–2 cm in z, or no overlap in xy).
- **Inserts are faintly self-lit.** Calendars, signs and thermometers get `emissiveMap = map`, `emissiveIntensity 0.3`, so they stay legible under awning shade and the heat grade.
- **Text is huge and on the nose.** One idea per sign. Square to the lens in inserts.
- **Every wide needs a scale reference:** a stickman, a door or a fence next to the big thing.
- **New locations** (an office, a palace, a mine) are built the same way: painted canvas textures, rounded boxes (`RoundedBoxGeometry`), saturated warm/cool pairs, one hero colour per set. Don't import photo textures.

---

## 7. Camera and shot grammar

### 7.1 Rules
1. **One move per shot**, sampled by shot-local `u`:
   ```js
   camMove(p0, p1, target0, target1, fov0, fov1, u)   // lerps position, look-at and FOV
   ease   = x => 1 - (1 - x) ** 3                        // arrivals, push-ins (default)
   easeIO = x => x < .5 ? 4x³ : 1 - (-2x + 2)³ / 2        // cranes, reveals, dissolve mix
   ```
2. **Word-anchored cuts:** each shot starts **2 frames before its cue word**: `S(i) = words[i].start − 2/30`. The cue word is the first word of the clause the shot illustrates.
3. **Transitions:**
   - Use an **8-frame dissolve** into reveals and time skips, and a **6-frame dissolve** for consequence wides.
   - The dissolve window is centred on the incoming shot's start: two composers render both shots, and the mix uses `easeIO`.
   - **Hard cuts** go on ridicule, the mockery close-up and the payoff.
4. **Scale ladder:** never put two shots of the same size back to back. Close → crane wide → street medium → low close-up → insert → extreme wide → low close-up.
5. **Shot length** is 1.0–2.2 s in a 10 s film. Shots get shorter into the consequence; the payoff shot holds to the end.
6. **Mockery = close, low, wide-ish lens** (FOV 54–56, camera at 0.8 m), with the antagonist leaning into the lens.
7. **Payoff = low hero shot** (camera 0.8 m, FOV 52–54) with the consequence visible behind the hero (glowing roofs) and a slow pull-back.
8. **Camera heights:**
   - default 1.0–1.6 m
   - authority low angle at 0.8 m
   - inserts square to the board at board height
9. **9:16 framing:**
   - Vertical moves (crane, pedestal) carry the frame.
   - Aim the look-at so faces sit at 25–55 % height.
   - Check every shot's caption card against faces. The reference had to re-aim S3 lower so the kid's face cleared "The town laughed.", and pull S5a back so "But that August," landed on wall, not mercury.

### 7.2 Lens cheat sheet (vertical FOV)

| Shot size | FOV | Example (reference) |
|---|---|---|
| Insert | 42 | calendar and thermometer at 2.4–2.9 m |
| Close / medium | 46–50 | farmer on the roof at ~4 m; crowd at ~5–6 m |
| Low close-up | 52–56 | Hank, payoff farmer, camera 0.8 m high and 2.8–3.5 m away |
| Crane / wide reveal | 50 → 62 | rises 5 → 13.5 m, pulls 9 → 23 m |
| Extreme wide | 58–60 | street from 25–32 m out, 11–14 m up |

### 7.3 Shot template: the reference shot list (reuse it as a skeleton)

| # | Role | Cue | Dissolve | Camera (from → to) | FOV | Action / light |
|---|---|---|---|---|---|---|
| S1 | **Hook**: hero doing the strange thing | frame 0 | none | close on the hero, rising slightly: `[fx+1.3, 3.55, 6.1] → [fx+0.9, 3.75, 5.2]`, look at `[fx, 4.7, 1.2]` | 46 | painting the roof, `content` → `happy` + squash on "white"; preset 0 |
| S2 | **Setup / context**: scale and place | "in the middle of summer" | 8 f | crane reveal, easeIO: `[1.5, 5, 9] → [-6.5, 13.5, 23]`, look `[0.2, 4.6, 0] → [4, 8.5, -12]` | 50 → 62 | sun, mesas, whole town; preset 0.08 |
| S3 | **Dismissal**: the crowd laughs | "The town laughed." | hard | street medium at eye level: `[0.15, 1.3, 13.8] → [0.3, 1.55, 14.8]`, look `[0, 1.4, 4]` | 50 | 3 laughing townsfolk, squash on "laughed"; hero small on the white roof behind |
| S4 | **Mockery line** (quoted) | first word of the quote | hard | low close-up, slow push: `[6.65, 0.78, 9.3] → [6.8, 0.82, 8.8]`, look `[7.2, 1.5, 2.6]` | 56 → 54 | Hank leaning, `smug`/`smugTalk`, mouth flaps only while quoting, squash on "roofs!"; shop sign behind |
| S5a | **Turn + time skip** (evidence insert) | "But that August," | 8 f | insert push-in square to the board: z +2.85 → +2.45 | 42 | calendar AUGUST, mercury 84 → 113 °F; preset 0.35 → 1 over the shot |
| S5b | **Consequence for everyone** | "every house…" | 6 f | extreme wide street, easeIO: `[-32, 14, 10.8] → [-25, 11.5, 10.4]` | 60 → 58 | roofs on the heat ramp 0.25 → 0.85 + wisps; crowd `worried`; hero's white roof stays cool |
| S6 | **Payoff** (2–3 words) | "Except his." | hard | low hero shot, slow pull: `[0.36, 0.8, 2.8] → [0.32, 0.86, 3.1]`, look `[0.3, 2, 16]` | 54 → 52 | hero `cool` with lemonade, glowing roofs behind, squash on "his."; holds to the last frame |

**Longer films:** keep this order and insert more beats from STYLE_GUIDE §10.2 between S2 and S5a:
- "why the authority won't listen"
- false failure
- an escalation triplet with a second taunt

Add a mechanism or explanation shot (cutaway or X-ray) before the payoff if the story needs one. Every added beat gets its own shot or move; the ladder and cut rules stay the same.

---

## 8. Script

### 8.1 Length budget

| Target | Words | Beats |
|---|---|---|
| 10–12 s | 30–35 | 6 (template below) |
| 30 s | 90–105 | 6 + context + 1 false failure + triplet |
| 60 s | 210–230 | the full 9-beat formula (STYLE_GUIDE §10.2) |

The reference spoke 33 words in 10.7 s (≈ 3.1 w/s including the beats; ≈ 3.6 w/s inside phrases) after editing.

### 8.2 The 10-second template (what "The White Roof" uses)
1. **Hook action** (frame 0): *[Person] did [strange specific thing], [when it makes no sense].*
2. **Dismissal:** *The [town / boss / court] laughed.* (3 words)
3. **Quoted mockery** (≤ 6 words, rhythmic): *"[Thing]'s for [X], not [Y]!"*
4. **Turn plus a time marker:** *But that [August / winter / Monday],*
5. **Consequence for everyone** (with a physical simile): *every [house] in [town] [baked like an oven].*
6. **Two-word payoff:** *Except his.* (or *Not hers.* / *All but one.*) Then stop.

### 8.3 Writing rules
- Every sentence can be drawn, and every noun gets a picture (§2.5).
- Concrete specifics: a colour, a month, a number, an object.
- One quoted line from the antagonist, short enough for 2–3 caption cards.
- Short sentences. Start turns with *But / Then / So*.
- No greeting, no "did you know", no outro.
- **Original stories only.** Use real-history inspiration freely, but build your own characters and situations.

### 8.4 VO markup for ElevenLabs v4 (bracket tags aren't spoken)
Put a tag **before** the line it colours, and use `...` for a tiny comic beat:
```
A farmer painted his whole roof white... in the middle of summer. [chuckles] The town laughed.
[mocking] "Paint's for fences, not roofs!" [serious] But that August, every house in town baked
like an oven. [knowing, satisfied] Except his.
```
Useful tags for this style:
- `[chuckles]`, `[laughs]`
- `[mocking]`, `[sarcastic]`
- `[serious]`, `[ominous]`
- `[excited]`, `[whispers]`, `[sighs]`
- `[knowing, satisfied]`

Use one tag per beat at most. Over-tagging makes the read theatrical.

---

## 9. Voice: choosing and generating in the ElevenLabs MCP

### 9.1 Selection procedure (do this every film)
1. **Get the voice ID from the library only.** Call `creative_list_voices`; never type a voice_id from memory, including the ones below. Base query:
   ```json
   {"languages": ["en"], "search": "warm storyteller narrator", "gender": "male",
    "use_cases": ["narrative_story"], "page_size": 15}
   ```
   Swap `search`, `gender` or accent words to fit the tone (table below).
2. **Match on three things:**
   - **Story setting** (accent that belongs in the world)
   - **Tone** (wry, ominous, wonder)
   - **Pace:** a voice that is naturally brisk survives the 1.22× speed-up best.
3. **Pick, don't ask.** Tell the user which voice was chosen and why, in one line. If the user named a voice, use it.

### 9.2 Shortlist (found in the library in Dec 2026; re-verify each in `creative_list_voices` before use)

| Story tone / setting | Voice (library name) | ID seen |
|---|---|---|
| **Default.** Folksy Americana, frontier or small-town comedy, "the town laughed" stories | **Nav – Warm, Southern, Storyteller** (middle-aged US male, plainspoken, dry) | `BAOICrHKJseZwwbJTrqi` |
| General American history, invention, business | Jason – Warm American Storyteller | `FmtiHEcHpocK7YiZwa46` |
| Serious history, science, empire, disaster | Theo – British Documentary | `AElJWPozA0yQRFqsLcYl` |
| British or industrial-era tales, cheeky working-class humour | Oz – Warm Geordie Narrator | `QMTUFSCSJ3j0mUEqU3BQ` |
| Continental-European settings (Vienna, Paris, Rome) | Carlos – Warm European | `I9DPHUWoXtNFYbtp0Fps` |
| Whimsical folklore, sea and village tales | Jeremy – friendly Irish | `N5OEakgvy8bwbFcXZzJ8` |
| Second-person "Imagine you…" / office satire (V3-style) | search `"conversational wry narrator"` (try both genders) | pick from results |
| Female-led stories or a female narrator wanted | search `"warm female storyteller"`, `gender: "female"` | pick from results |

### 9.3 Generation call (what worked)
```
creative_generate_speech {
  model_id: "eleven_v4",
  voice_id: <from list_voices>,
  generations_count: 2,               // two takes, then pick the better read
  prompt: <script with §8.4 tags>
}
```
- **Cost:** ≈ 118 credits per take for 33 words (scales with characters). No confirmation needed for speech.
- **Never re-call to retry**: it charges again. If both takes are bad, say so and ask before generating more.
- Pick a take by listening notes from the user, or by Scribe: fewest mis-timed words, cleanest payoff.

### 9.4 Word timing via Scribe (free)
1. Take the speech result's `flow_id` and `generation_id`.
2. `creative_add_flow_asset_node { flow_id, modality: "audio", generation_id, label: "VO take 1" }` returns a node id.
3. `creative_transcribe_audio { model_id: "eleven_scribe_v1", flow_id, connect_from: [<node id>] }` returns word-level times.
4. `creative_get_generations { flow_id, generation_ids }` returns the audio URLs. Download them (they're your own outputs) to `render/vo/take1.mp3` and `take2.mp3`.

- Don't poll flow status; the tools return when the job starts.
- **Scribe quirk:** silent bracketed tags get assigned time. A word that follows a tag ("But", "Except") must start where `silencedetect` says the voice resumes, not where Scribe says.

---

## 10. VO post ([build_vo.py](demo/build_vo.py))

**Pipeline:**
1. Cut long pauses down to short beats.
2. `atempo 1.22` (pitch kept).
3. `highpass 70 Hz`, resample to 48 kHz.
4. Pad the tail by 0.45 s.
5. Two-pass loudness to **−14 LUFS**, then `alimiter limit=0.84` (≈ −1.5 dBTP).
6. Remap Scribe word times through the same edit, then write `words.json`, `timing.json` (frame count) and `render/captions.ass`.

**Per new take, update the constants:**
1. `SCRIPT` in `make_words.py`: the spoken text **without** tags, with punctuation. Its word count must equal the `SCRIBE` length (there's an assert).
2. `PAUSES`: from
   ```powershell
   ffmpeg -hide_banner -i render/vo/take1.mp3 -af silencedetect=noise=-38dB:d=0.3 -f null -
   ```
   Use `(silence_start, silence_end, beat_to_keep)`. Beats to keep:
   - 0.14–0.15 s after a comma or short sentence
   - 0.18 s before the turn
   - **0.24 s (the longest) before the payoff**
3. `SCRIBE`: (start, end) per word from Scribe, minus tags. Snap tag-following words to silencedetect.
4. `SPEECH_END`: where silencedetect says the voice stops (Scribe pads the last word).
5. Run `python build_vo.py` from the film folder. Frames = round((last word end + 0.45) × 30).

**Lengths:**
- The film is as long as the VO. Don't stretch the VO to a target length; adjust the script instead.
- A 10 s brief that reads at 10.7 s is fine (the reference is 11.17 s).

---

## 11. Music bed ([mix_music.py](demo/mix_music.py))

### 11.1 Generation (what worked)
```
creative_generate_in_flow {
  node_type: "music", model_id: "eleven_music_v2_5",
  model_parameters: {"duration_seconds": <film length + 1, rounded up>, "instrumental": true},
  prompt: "Instrumental, no vocals. <genre that matches the setting>: <2–3 named instruments>
           at a playful <100–120> BPM. Sparse, airy, mixed to sit under narration."
}
```
- **Cost:** ≈ 90 credits for 12 s. No confirmation needed.
- The parameter is **`duration_seconds`** (`duration_secs` is rejected).
- **The model ignores structure instructions.** The reference prompt asked for "plucks for 7 s, then a tense drone, then a resolving chord" and got steady plucks throughout. Don't rely on timed sections; shape the bed in the mix instead.
- Reference prompt: *"Light, quirky comedic country-folk bed: bouncy pizzicato strings, plucked banjo and a soft oompah tuba at a playful 112 BPM… Sparse, airy, mixed to sit under narration."*
- **Genre by setting:**

| Setting / tone | Genre and instruments |
|---|---|
| Americana / frontier | pizzicato, banjo, tuba |
| Ancient China / Japan | plucked guzheng or koto, light hand percussion |
| Europe / 1800s | pizzicato strings, bassoon, glockenspiel |
| Office / modern satire | muted marimba, pizzicato, soft clicks |
| Ominous | low pizzicato, ticking, sparse piano |

### 11.2 Mix rules
| Setting | Value |
|---|---|
| Leading silence | trimmed (first sample above −50 dBFS) so the bed starts at frame 0 |
| Bed level | **−22 LUFS** measured on its own |
| Duck | −4 dB under speech: phrases from `words.json` merged across gaps < 0.60 s, attack 80 ms, release 250 ms. The 0.60 s gap stops the bed pumping on breaths. |
| Ending | 0.35 s fade on the bed's last samples |
| Bus | voice + bed through `alimiter limit=0.84`. Final ≈ −14.5 LUFS, ≈ −1.5 dBTP. |

- **Payoff dropout:** let the bed end, or fade it, ≈ 0.5 s before the payoff words so the two-word punchline lands in silence. In the reference the track's natural decay ended at 9.4 s and "Except his." starts at 9.94 s. Keep this deliberately; if a generated bed runs through the payoff, add a 0.3 s fade ending at the payoff word's start.
- Run `python mix_music.py`, then re-export (§13). Check `render/vo/mix_wave.png` by eye; Claude can't listen, so the user should.

---

## 12. Captions ([make_words.py](demo/make_words.py))

| Property | Value |
|---|---|
| Format | ASS burned in with ffmpeg; PlayRes 1080 × 1920 |
| Font | **Arial Black 58** (Montserrat Black isn't installed; to switch, drop the TTF in `render/fonts/` and change the `Style:` line) |
| Colour | white, black outline 4.5, shadow 2 (40 % black) |
| Position | `\pos(540,1345)`, centred at ≈ 70 % height |
| Pop | `\fscx92\fscy92\t(0,66,\fscx100\fscy100)`: 92 % → 100 % over 66 ms |
| Chunking | ≤ 3 words / ≤ 16 chars; break after `, . ? ! : ;` (ignoring closing quotes) |
| Timing | a card shows from its first word's start until the next card; no gaps. The first card starts at 0.0; the last card holds to the final frame. |
| Text | exact spoken words, sentence case, punctuation and quotes kept; no tags |

---

## 13. Render and export

From the film folder (e.g. `demo/`):

1. Serve the folder (keep it running):
   ```powershell
   python -m http.server 8765
   ```
2. Spot-check stills (`render/still_NNN.jpg`):
   ```powershell
   python render.py 0 60 120 180 240 300
   ```
3. Render all frames (`render/frames/%05d.jpg`, about 50–60 s per 300 frames):
   ```powershell
   python render.py
   ```
4. Build the narration and the mix:
   ```powershell
   python build_vo.py
   ```
   ```powershell
   python mix_music.py
   ```
5. Export, from `render/`:
   ```powershell
   ffmpeg -y -loglevel error -framerate 30 -i frames/%05d.jpg -i vo/mix.wav -vf "ass=captions.ass:fontsdir=fonts" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart out.mp4
   ```

- Playwright Chromium is launched with `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`. `index.html` maps `three` to `./node_modules/three/build/three.module.js` (three 0.188).
- On Windows, run Python that prints unicode with `PYTHONIOENCODING=utf-8 python -X utf8`, and use absolute paths: the shell cwd can reset.
- Contact sheet, from `render/`:
   ```powershell
   python ../sheet.py sheet.jpg still_000.jpg still_060.jpg still_120.jpg
   ```

**Folder layout**
```
<film>/
  index.html  package.json  node_modules/three
  src/main.js  src/world.js  src/puppets.js
  make_words.py  build_vo.py  mix_music.py  render.py  sheet.py
  cover.py                           ← from §17.3
  words.json  timing.json            ← written by build_vo.py
  render/
    captions.ass  fonts/  frames/  out.mp4
    cover.jpg  youtube.txt           ← §17
    vo/take1.mp3 take2.mp3 narration.wav music.mp3 mix.wav mix_wave.png
```

---

## 14. Review before handing over (mandatory)

Use the installed **watch** skill (local engine: `--engine local --detail balanced --no-whisper`) and the **shot-director** review checklist on the final `out.mp4`. Then run these checks:

**Picture**
- [ ] Frame 0 is a composed, lit poster frame. Word 0 starts at 0.0 s.
- [ ] Every shot has exactly one move, and nothing lingers static.
- [ ] Each cut falls 2 frames before its cue word. Dissolves only where §7.1 allows.
- [ ] Scale ladder: no two neighbouring shots share a size or angle. Every wide has a scale reference.
- [ ] **Caption collisions:** grab a frame inside each caption card. No card covers a face, the mercury or a key sign.
- [ ] **Flicker / z-fighting:** compute the mean absolute frame-to-frame difference across the film. A smooth curve means pass.
  - Isolated spikes that land exactly on a `hitAt` word are the intended 3-frame squash.
  - Anything else is a bug: coplanar planes, shadow acne or popping.
- [ ] Inserts are readable at phone size. Text is square to the lens and self-lit.
- [ ] Characters show no shading. Their tint follows the preset, and shadows land on the world.

**Sound**
- [ ] VO −14 LUFS; mix ≈ −14.5 LUFS integrated, ≤ −1.5 dBTP:
  ```powershell
  ffmpeg -i out.mp4 -af ebur128=peak=true -f null -
  ```
- [ ] The bed starts at frame 0, sits about 12 dB under the voice, doesn't pump on breaths, and drops out before the payoff.
- [ ] The video ends ≤ 0.45 s after the payoff word.

**Delivery**
- [ ] 1080 × 1920, 30 fps, yuv420p, AAC 48 kHz, faststart.
- [ ] Cover, title and description made and checked (§17).
- [ ] Report to the user:
  - shot list with times
  - voice used and why
  - credits spent
  - what was checked
  - what wasn't done (font, motion blur…)
  - a reminder to listen, since Claude can't hear the audio

---

## 15. Runbook: script → finished video

1. **Brief.** Note the length, tone and setting. Pick the world preset (Sunlit Stylized by default) and the presets the story moves through.
2. **Script.** Write or tighten it with §8: word budget, beat template, one quoted taunt, a hard payoff. Add the §8.4 tags. Show it to the user only if they asked to approve it; otherwise proceed.
3. **Voice.** Run `creative_list_voices` and pick per §9.2. State the choice in one line.
4. **VO.** `creative_generate_speech` with 2 takes, then the asset node, then Scribe, then download both takes.
5. **VO post.** Run silencedetect and fill `SCRIPT`, `PAUSES`, `SCRIBE` and `SPEECH_END`, then `python build_vo.py`. Now `words.json` drives everything.
6. **Shot list.** One shot per clause in the §7.3 format (role, cue word, dissolve, camera from → to, FOV, action, preset). Check it against the ladder and caption-band rules before coding.
7. **Build.**
   - Copy `demo/` to `films/<slug>/`.
   - Add costumes, hats, expressions and props (§5).
   - Add sets with the painted kit (§6).
   - Replace `shots[]` in `main.js`, cueing with `S(i)` and `ws(i)`.
   - Faces change on cue words; add a `hitAt` squash on each stressed word.
8. **Stills pass.** Render one still per shot plus each caption midpoint and fix framing. Repeat until clean.
9. **Music.** `creative_generate_in_flow` (§11.1), save to `render/vo/music.mp3`, then `python mix_music.py`.
10. **Full render and export** (§13).
11. **Review** (§14). Fix, re-render the affected frames, re-export.
12. **Package** (§17): `render/cover.jpg`, then the title and description in `render/youtube.txt`.
13. **Hand over:** links to `out.mp4`, `cover.jpg` and `youtube.txt`, the title and description as text, and the §14 report.
14. **Clean up** (§18).

Typical credits: 2 VO takes (≈ 120 each per 35 words), Scribe 0, music ≈ 90, so **≈ 330 credits for a 10 s film**. VO cost scales with script length.

---

## 16. Known gaps and lessons

- **Gaps vs STYLE_GUIDE:**
  - captions use Arial Black, not Montserrat
  - no sub-frame motion blur (needed only for flight transitions)
  - the sun disc is placed for composition, not physically
- **watch skill:** first-run engine setup (Gemini vs local) is still the user's choice; the local engine was used per run.
- **Lessons:**
  - Z-fighting hides in inserts: offset every decal or layered plane.
  - Re-check captions after any camera change.
  - Scribe times tags.
  - Music models ignore timed structure.
  - A 0.60 s duck-merge gap avoids pumping.
  - Trim generator leading silence.
  - Never repeat a paid generation to "retry".

---

## 17. Packaging: cover, title, description

Make these for **every** film, after the review (§14) passes. Don't wait to be asked.

| Deliverable | File |
|---|---|
| Cover image | `render/cover.jpg`: 2160 × 3840 (9:16), JPG, under 2 MB |
| Title and description | `render/youtube.txt`: one title, one description, ready to paste |

Reference set: "Why He Made the Senate Wait" ([cover.jpg](videos/senate-wait/cover.jpg), [youtube.txt](videos/senate-wait/youtube.txt)).

### 17.1 Cover: the idea
Stage a **new still** with the film's own sets and cast. Don't grab a film frame: those are framed for captions, not for big lettering.

1. **One frame, one question.** Show the moment *just before* the payoff, never the payoff itself. The viewer should ask "what happens next?".
2. **Three layers:**
   - **Front:** the hero, large, with a readable expression (`smug`, `cool`, `worried`) and **one** prop that tells the story.
   - **Middle:** the people who are wrong (stern, laughing or bored), small.
   - **Back:** the threat or evidence on its way.
3. **2–4 words of lettering** that add to the title and never repeat it. Title: "Why He Made the Senate Wait…"; cover: "WAIT FOR IT...".
4. **Tidy the set.** Hide anything half covered or competing: extra signs, nameplates, stacks, lecterns. The big lettering should be the only text people read.

### 17.2 Cover: layout (2160 × 3840)

| Zone | Height | What goes there |
|---|---|---|
| 0–480 px | top 12 % | plain wall or sky only (a 3:4 crop removes it) |
| 520–1300 px | 14–34 % | lettering, two lines |
| 1300–2100 px | 34–55 % | threat or evidence, then the supporting cast |
| 2100–3300 px | 55–86 % | hero's face, hands and prop |
| 3300–3840 px | bottom 14 % | nothing important |

- **Lettering:** Arial Black, line 1 white `#FFFFFF`, line 2 gold `#FFD25A`. Ink outline 76 px, a 26 px drop, tilted −2°. The code sizes and stacks it.
- **Bloom:** about 0.05. The film's 0.22 makes watches, clocks and white heads glow.
- **Lens:** FOV about 52, camera about 1.5 m high, looking slightly up so there is room for the lettering.

### 17.3 Cover: code
**1.** Paste this at the **end of the film's `src/main.js`** (never `demo/`), then rewrite `COVER_TEXT` and the body of `setup`. It reuses the film's own cast, presets, `resetPose`, `applyPreset` and `fitShadow`, and doesn't affect the video frames. The example stages "The White Roof".

```js
// ---------- cover image (§17) ----------
const COVER_TEXT = [["DON'T", 500, '#FFFFFF'], ['LAUGH YET...', 328, '#FFD25A']];   // text, largest size, colour
const coverShot = { name: 'cover', start: Infinity, end: Infinity, inFrames: 0, setup(t) {
  applyPreset(1); bloomStrength = 0.05; world.setPaint(1); setHeat(world.roofHot, 0.6);
  farmer.root.position.set(-0.3, 0, 7.6); farmer.pose = { expr: 'cool', armR: 35, elbowR: 100, armL: 14, tilt: -4, blink: false };
  roller.visible = false; lemon.visible = true; counter(lemon, 35, 100, 1);
  woman.root.position.set(-1.45, 0, 4); woman.pose = { laugh: true, expr: 'laugh', armR: 95, elbowR: -10 };
  hank.root.position.set(1.3, 0, 4); hank.pose = { laugh: true, expr: 'laugh', armL: 100, elbowL: 15 };
  kid.root.visible = false;
  camMove([-0.1, 1.5, 11.2], [-0.1, 1.5, 11.2], [0, 2.3, 5], [0, 2.3, 5], 52, 52, 0);
  fitShadow(0, 1.5, 4, 12);
} };
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = CW; c.height = CH;
  const size = (w, h) => { renderer.setSize(w, h, false); A.c.setSize(w, h); final.setSize(w, h); };
  if (!shots.includes(coverShot)) shots.push(coverShot);
  size(CW, CH);
  mixPass.uniforms.tA.value = mixPass.uniforms.tB.value = renderInto(A, shots.indexOf(coverShot), 0.4, 0); mixPass.uniforms.uMix.value = 1;
  final.render(); g.drawImage(renderer.domElement, 0, 0); size(W, H);
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(10,30,40,0.55)'); sh.addColorStop(1, 'rgba(10,30,40,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 567;               // top of line 1: safe in a 3:4 crop
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Arial Black"`; const s = Math.min(max, max * 1620 / g.measureText(txt).width); y += s * 0.716;
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Arial Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 72;
  }
  return c.toDataURL('image/png');
};
```

**2.** Save this as `cover.py` in the film folder. It starts its own local server, so nothing else needs to run.

```python
"""Render the cover: python cover.py  ->  render/cover.jpg + render/cover_check.jpg"""
import base64, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'render')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=HERE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 300, 'height': 520}); logs = []
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    pg.add_init_script("addEventListener('error', () => { window.failed = true; })")
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    pg.wait_for_function('window.ready === true || window.failed', timeout=40000)
    if pg.evaluate('!!window.failed'): sys.exit('\n'.join(logs))
    im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('window.renderCover()').split(',', 1)[1]))).convert('RGB'); b.close()
path = os.path.join(OUT, 'cover.jpg')
for q in (90, 85, 80, 72, 64):
    im.save(path, quality=q)
    if os.path.getsize(path) < 2_000_000: break
sheet = Image.new('RGB', (1330, 1290), 'white')      # full, 3:4 crop, phone size, tiny
for pic, size, at in ((im, (720, 1280), (5, 5)), (im.crop((0, 480, 2160, 3360)), (480, 640), (740, 5)), (im, (210, 373), (740, 660)), (im, (110, 196), (970, 660))):
    sheet.paste(pic.resize(size, Image.LANCZOS), at)
sheet.save(os.path.join(OUT, 'cover_check.jpg'), quality=90)
print(im.size, os.path.getsize(path) // 1024, 'KB', 'quality', q)
```

**3.** Run it from the film folder:
```powershell
python cover.py
```

### 17.4 Cover: checks
**Look at** `render/cover_check.jpg`, fix, and re-render until every line passes. Delete the check sheet at the end.
- [ ] The lettering reads at the smallest size (110 px wide), and all of it survives the 3:4 crop.
- [ ] The lettering doesn't cover a face, the hero's prop or the threat.
- [ ] The hero's expression and prop are clear at 210 px wide.
- [ ] No face is cut off by the edge of the frame or hidden behind the hero (a hat peeking out is fine if the others are clear).
- [ ] Held props really touch the hand. Hanging things hang straight down.
- [ ] No strip of sky above the top of a wall, no half-covered signs, no strong glow on white objects.
- [ ] Details agree with each other (a wall clock and a watch show the same time).
- [ ] 2160 × 3840 and under 2 MB.

### 17.5 Title
- **About 40–60 characters**, hard limit 100. Put the hook in the first 40, because long titles get cut off.
- **Open a gap the film really closes.** Name the strange action, not the lesson.
- Shapes that fit this style:
  - *Why He [strange action]*: "Why He Made the Senate Wait for a Dust Storm"
  - *He [strange action] Until [turn]*: "He Stalled the Senate Until the Sky Went Dark"
  - *The [Man / Town / King] Who [strange action]*: "The Man Who Talked Until the Dust Arrived"
- Title case. No all caps, emoji, hashtags or "you won't believe". Don't give away the payoff.
- Give **one recommended title plus two alternatives** in the hand-over. Only the recommended one goes in `youtube.txt`.

### 17.6 Description
400–800 characters, plain words, in this order:

1. **Hook** (1–2 sentences): who, when, what they wanted, and the twist. It has to work alone, because it may be all that shows.
2. **Story** (2–4 sentences): the setting and the problem, stopping at the payoff.
3. **What happened next** (1 sentence): a real, dated result. Real history only.
4. **"How true is it?"** (2–3 sentences): what is documented, what is legend or disputed, and that the dialogue is dramatized. For an invented story, replace 3 and 4 with one line: "An original short story."
5. **Hashtags:** exactly three: `#shorts`, the genre, the topic.

Format of `render/youtube.txt`:
```
TITLE
Why He Made the Senate Wait for a Dust Storm

DESCRIPTION
In 1935, Hugh Bennett needed the Senate to care about dirt. So he kept talking until the dirt showed up.

The Great Plains were blowing away. ... In Washington, the story goes, he heard a big storm was rolling east and stalled until the windows went dark.

On April 27, 1935, the Soil Conservation Act became law.

How true is it? The Dust Bowl, Bennett and the law are all real. The stalling story comes mostly from Bennett's own retelling, and sources disagree on the exact date. The dialogue here is dramatized.

#shorts #history #dustbowl
```

**Accuracy (real history):**
- Look up every name, date and number before it goes in the title or description. Prefer archives, museums, government and university pages.
- Write "the story goes" for anything resting on one person's retelling. If sources disagree on a date, leave it out or say so.
- List the sources in the hand-over, and say if only search excerpts were read.

### 17.7 Hand-over and upload
- Give the user the cover link, the title with its two alternatives, the full description text, and any accuracy caveat.
- **The user uploads.** Claude never signs in to, posts to or changes the YouTube channel unless asked to.
- To add the cover (as of December 2026): on a computer, YouTube Studio → Content → Shorts → open the Short → Thumbnail → Upload file → Save. The account must be verified. Custom covers for Shorts are new and the size limit is reported differently (2 MB or 50 MB), so stay under 2 MB and check [YouTube Help](https://support.google.com/youtube/answer/72431?hl=en) if the option is missing.
- People swiping the Shorts feed reportedly don't see the cover; it shows on the channel page and in search. **Frame 0 still has to work as a poster (§2.8).**

---

## 18. After the film is finished: keep the video, delete the code

A standing rule from the creator. The project keeps one code folder per style: `demo/` (English), `../lich-su-dieu-ky/films/dau-ho-quyen/` (Vietnamese), `../8bit-anime/cleave_8bit/` (8-bit).

1. Copy `out.mp4` (as `video.mp4`), `cover.jpg` and `youtube.txt` to `videos/<slug>/`, or `../lich-su-dieu-ky/videos/<slug>/` for the Vietnamese channel. Compare file hashes with the originals.
2. Commit the film's code to Git, so it can be brought back if the creator asks for a change. The voice and music files are not in Git: once they are deleted, a new voice-over has to be generated and paid for again.
3. Delete `films/<slug>/`, including frames, WAV and MP3. Never delete the three folders above or the shared sound tools `../lich-su-dieu-ky/films/*.py`.
4. Commit the removal, and point any hand-over links at `videos/`.

**Older films for reference.** All film code up to 23 December 2026 is in commit `94afe0d`, from before the project was split by channel. From the `ReelGen` root, bring a folder back with `git restore --source 94afe0d -- films/<slug>`, look at it, then delete it again:

| Film | Worth looking at for |
|---|---|
| `films/senate-wait` | 1930s Washington, dust storm; grew directly out of `demo/`. `channel/src/` holds its `world.js` and `puppets.js` |
| `films/great-stink` | Victorian London, river, diagrams |
| `films/ice-king` | Ships, ice, tropical port; set kit in `src/setkit.js` |
| `films/pigeon-bomb` | 1940s laboratory, pigeons (`src/pigeon.js`) |

Newer films are under this folder, each in the commit shown: `git restore --source <commit> -- short-stories/films/<slug>`, also from the `ReelGen` root.

| Film | Commit | Worth looking at for |
|---|---|---|
| `ghost-army` | `3bfa3ea` | 1940s army, tanks, trucks and guns (`src/warkit.js`), crowds, night scene, table map |
| `hanoi-rats` | `3bfa3ea` | Colonial Hanoi, rats with and without tails (`src/rat.js`), sewer tunnel and cutaway (`src/sewer.js`), blackboard inserts |
| `parachute-beavers` | `a96f4af` | Beavers (`src/beaver.js`), folding box, parachutes, plane inside and out (`src/gear.js`), mules, mountain pond; `reach()` in `src/shots.js` puts a puppet's hand on an object |

These three and the last three in the first table use the split-up engine (`engine.js`, `kit.js`, `sets.js`, `shots.js`), which is also in `../lich-su-dieu-ky/films/dau-ho-quyen/src/`.
