# "Ink Stickmen in a Painted World": three.js Style Guide

This guide was decoded from three reference shorts by the same channel:

| ID | Topic | Length | World variant |
|---|---|---|---|
| **V1** | An ancient seismoscope warns an emperor | 64.9 s | **A: Storybook Painterly** (palace, hills, moonlit night) |
| **V2** | Why railroads leave expansion gaps | 65.2 s | **B: Sunlit Stylized** (desert canyon, steel, steam) |
| **V3** | Japan's "career development room" | 60.5 s | **C: Cel-Ink** (office, outlines on everything) |

Reference stills are in [refs/](refs/):
- `sheet_*`: 1 fps contact sheets.
- `*_motion_*`: 5 fps strips of camera moves and transitions.
- `*_grid`: 540×960 detail frames.

Use them to calibrate your eye. Don't use them as textures. Build original characters, stories and assets. The goal is the *style*, not a copy of any episode.

Timestamps below are `m:ss` or seconds into each video. Numeric light, colour and timing values are **eyeballed from frames**. They are starting points to tune against the refs, not measurements.

---

## 0. The visual DNA

If you remember nothing else, remember these rules.

1. **Flat 2D characters, fully 3D world.**
   - Characters are paper-flat "stickmen": a big round white head, a coloured capsule body, and black line limbs, with a thick, slightly wobbly black ink outline.
   - Everything else is lit, shadowed, textured 3D with real parallax.
   - The clash between the two *is* the look.
2. **Characters are lit by the scene but never shaded.** They take on the scene's colour (blue at night, gold at sunset) and they **cast shadows** onto the 3D world. They never get gradients, specular highlights or form shading.
3. **The camera is always moving.** Every shot has one slow, purposeful move: a push, orbit, crane or tracking move. Location changes are often one continuous, motion-blurred flight instead of a cut.
4. **Literal illustration.** Every noun phrase in the narration gets its own picture within about 0.5 s. When the narrator mentions a frog's mouth, you see a frog's mouth.
5. **Fast pacing.**
   - Narration runs at about 3.6 words/s (≈215 wpm).
   - The image changes every 1–3 s.
   - Transitions are short dissolves (≈0.27 s), with hard cuts saved for punchlines.
6. **Lighting tells the time and the mood.** It changes on every story beat: warm interior, then bright day, then sunset ray-burst, then blue moonlight with warm torches. Each beat is a lighting preset (§5).
7. **Diegetic text carries the jokes.** Signs, labels, newspapers, calendars and phone screens are written into the 3D world. They are big, legible and on the nose.
8. **Word-by-word captions.**
   - 1–3 words per caption card, synced to the voice.
   - White heavy sans with a black outline, centred at about 70% of frame height.
9. **No intro and no outro.** The first word of the voiceover lands on frame 0. The video ends on the payoff's last word.

---

## 1. Delivery format and render spec

| Setting | Value |
|---|---|
| Resolution | 1080 × 1920 (9:16). Render the canvas at exactly this size with pixelRatio 1. |
| Frame rate | 30 fps (the refs are h264, 30 fps) |
| Duration | 58–66 s |
| Colour | sRGB output. `THREE.NeutralToneMapping` (keeps flat character whites close to white; ACES greys them). Use AgX only for painterly sunset scenes if you want more roll-off. |
| Exposure | 1.0 (adjust per preset, §5) |
| Shadows | `PCFSoftShadowMap`, shadow map 2048–4096 for the key light, bias −0.0005, normalBias 0.02 |
| Anti-aliasing | MSAA (`antialias: true`) plus `alphaToCoverage` on character cut-outs |
| Safe zones | Keep faces in the top 62% of the frame. The caption band is 64–76% height. The bottom 14% is covered by platform UI: no key action there. |
| Frame 0 | A composed, lit frame that works as a thumbnail. Never black. |

---

## 2. Characters: flat 2D ink stickmen

### 2.1 Construction (in head units, H = head width)

```
          ___________
       .-'           '-.        HEAD: slightly wide oval, 1.00 W × 0.92 H
      /    ●       ●    \       fill: off-white #FBF8F1 (V1/V2) / #FFFFFF (V3)
     |                   |      outline: #141414, ~3.2% of H, hand-wobbled
      \      ‿‿‿‿       /       eyes at 45% down, spaced 0.30 H
       '-.___________.-'        mouth at 70% down
           |  body  |           BODY: rounded capsule/robe, 0.55–0.70 H wide,
           |  (flat |                 1.1–1.4 H tall, overlapped by head ~0.1 H
      \____| colour)|____/      ARMS: single black lines, 0.035 H thick, ~1.0 H long,
           |________|                 no hands (or a tiny nub); 2 segments max
             |    |             LEGS: black lines, 0.8–1.0 H, small dark shoe blob
            _|    |_                  (long robes hide legs entirely: V1 emperor)
   total height ≈ 3.0–3.3 H
```

Detail rules:
- **The head is the actor.** It is about one third of total height and often bigger in close-ups. Heads tilt ±15° independently of the body and overlap it.
- **Outline:**
  - One continuous ink stroke around every shape: head, body, hat and props held in hand.
  - Hand-drawn wobble with about 1–1.5% radius noise.
  - Round joins and caps.
  - The stroke is **baked into the texture**, so it scales with distance (thinner in wides). That matches the refs.
- **Body = costume.** Fill with flat colour plus at most two flat details. Never use gradients or texture.
  - Robe with a sash (V1 inventor, blue #2F5FB0 with a gold sash).
  - Emperor robe (dark navy #2A2F5C with a red/gold X sash).
  - Teal vest with suspenders and a red neckerchief (V2 engineer).
  - Mustard vest with a watch chain (V2 boss).
  - Navy suit with a red tie and an ID lanyard (V3).
  - Chain-mail tunic drawn as a dot grid (V1 guards).
- **Headwear carries identity**, drawn as flat shapes with outline:
  - striped engineer cap
  - bowler hat
  - top hat
  - emperor's flat mortarboard with bead strings
  - hair bun with a pin
  - guard helmet with a red plume
- **Hair** is a flat black or brown shape like a cap or bowl. Grey sides are used for older men.
- **Skin and head colours:**
  - Default heads are white.
  - Secondary characters may get pale yellow-orange heads (#F2C46B, V3 slacker) or coloured bodies to tell a crowd apart: purple, yellow, green.
  - **Anger turns the whole head purple (#7F3FC6).**

### 2.2 Expression library (face layer swaps)

The face is a separate texture layer. Swap it on the word that motivates it.

| Key | Eyes | Brows | Mouth | Extras | Used for |
|---|---|---|---|---|---|
| `neutral` | 2 small dots (0.07 H) | none or tiny | short flat line | – | narration, listening |
| `smug` | half-lidded (flat top lid line over dot) | one raised | asymmetric smirk | – | bosses, the doubting authority |
| `stern` | dots | angled down toward centre | down-curve "frown" | mustache for elders | emperor, boss |
| `shock` | **ring eyes** (open circles 0.16 H with dot pupils) | raised | small "o" | sweat drop | realisation, fear |
| `scream` | ring eyes | raised | big open oval, dark inside | motion lines | running, warning |
| `laugh` | closed upturned arcs (∩∩) | – | wide open D-mouth or teeth | tear drops, head shake | mocking crowd |
| `grin` | closed arcs | – | **grid-teeth grimace** (white rounded rect + 3–5 vertical lines + 1 horizontal) | – | menacing politeness (V3 boss), nervous |
| `angry` | dots or slashes | hard V | grid teeth or snarl | **purple head**, white steam puffs from the head | V2 boss "face goes purple" |
| `sleep` | closed flat lines | – | small line | "Z z" letters floating | V1 night |
| `happy` | closed arcs | – | wide smile with teeth line | sunglasses, drink with straw | V3 "paradise" |
| `worried` | dots, brows up | slanted up | wavy line | 1 sweat drop at temple | V2/V3 |

Blinks: hold 2 frames of closed lines every 2–4 s (random) on neutral and smug faces.

### 2.3 Animation (2D puppet, not skeletal)

Characters are puppets: rigid flat parts rotating on pivots. Keep it snappy and cheap.

| Action | Recipe |
|---|---|
| Idle | body scaleY 1.00 → 1.02 sine 0.5 Hz; head rot ±2° at 0.3 Hz |
| Talk | head bob ±3° on each stressed syllable; swap mouth open/closed at 6–8 Hz while the character's line plays |
| Laugh | head shakes ±6° at 6 Hz, body bounces 2% at 3 Hz, `laugh` face |
| Walk | 2 steps/s; legs swing ±25°; body bob 3% at 4 Hz; arms counter-swing ±20°. The camera usually leads the walk (§6). |
| Run | 3.5 steps/s, legs ±40°, body leans 12° forward, `scream` face, arms up |
| Lean-in | For close-ups the whole puppet tilts 10–20° toward the lens and the head is offset toward camera (V2 0:14 boss, V3 0:31 boss peeking round the door). |
| Anger | 0.1 s shake ±1.5% position, steam puff sprites scaling 0 → 1 → 0 over 0.6 s from the sides of the head |
| Expression hit | On the motivating word: face swap plus a 3-frame squash (scaleY 0.94, scaleX 1.04, then back) |

Props held by characters (newspaper, phone, cane, wrench, lantern, gift box) are also **flat outlined cut-outs** parented to a hand point. The exception is when a prop becomes the subject of an insert shot: then the hero version is 3D (see the phone, button and box in V3).

### 2.4 three.js implementation: billboard puppets

**Approach:**
- Each part is a `PlaneGeometry` with a `CanvasTexture` drawn procedurally (or painted SVG/PNG) using `MeshBasicMaterial`.
- Basic material is unlit, so no shading. Its `color` acts as the **scene tint**.
- Shadows cast through the alpha cut-out.
- The whole puppet yaws to face the camera (cylindrical billboard), so it stays upright on the ground.

```js
import * as THREE from 'three';

const INK = '#141414';

function canvas2d(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
  return [c, g];
}

// Hand-drawn wobble: low-frequency radius noise, deterministic per seed.
function wobblyEllipse(g, cx, cy, rx, ry, seed = 1, amp = 0.012) {
  g.beginPath();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const n = 1 + amp * Math.sin(a * 3 + seed) + amp * 0.6 * Math.sin(a * 7 + seed * 2.3);
    const x = cx + Math.cos(a) * rx * n, y = cy + Math.sin(a) * ry * n;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
}

function toTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// HEAD (blank: the face is a separate layer so it can be swapped)
function headTexture({ fill = '#FBF8F1', seed = 1, size = 512 } = {}) {
  const [c, g] = canvas2d(size, size);
  const stroke = size * 0.032;
  wobblyEllipse(g, size / 2, size / 2, size / 2 - stroke, (size / 2 - stroke) * 0.92, seed);
  g.fillStyle = fill; g.fill();
  g.lineWidth = stroke; g.strokeStyle = INK; g.stroke();
  return toTexture(c);
}

// FACE layer: draw only the features, transparent elsewhere.
function faceTexture(expr, size = 512) {
  const [c, g] = canvas2d(size, size);
  const s = size, ex = s * 0.15, ey = s * 0.45, cx = s / 2;
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = s * 0.028;
  const dot = (x) => { g.beginPath(); g.arc(x, ey, s * 0.035, 0, 7); g.fill(); };
  const ring = (x) => { g.beginPath(); g.arc(x, ey, s * 0.08, 0, 7); g.stroke();
                        g.beginPath(); g.arc(x, ey, s * 0.022, 0, 7); g.fill(); };
  const arcEye = (x) => { g.beginPath(); g.arc(x, ey + s * 0.02, s * 0.05, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); };
  const teeth = () => {                       // the grid-teeth grimace
    const w = s * 0.3, h = s * 0.13, x = cx - w / 2, y = s * 0.64;
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, w, h, h * 0.35); g.fill(); g.stroke();
    g.lineWidth = s * 0.016; g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2);
    for (let i = 1; i < 5; i++) { g.moveTo(x + (w * i) / 5, y); g.lineTo(x + (w * i) / 5, y + h); }
    g.stroke(); g.fillStyle = INK; g.lineWidth = s * 0.028;
  };
  const line = (w = 0.12, y = 0.7) => { g.beginPath(); g.moveTo(cx - s * w / 2, s * y); g.lineTo(cx + s * w / 2, s * y); g.stroke(); };
  switch (expr) {
    case 'neutral': dot(cx - ex); dot(cx + ex); line(); break;
    case 'shock':   ring(cx - ex); ring(cx + ex); g.beginPath(); g.arc(cx, s * 0.72, s * 0.035, 0, 7); g.stroke(); break;
    case 'laugh':   arcEye(cx - ex); arcEye(cx + ex);
                    g.beginPath(); g.arc(cx, s * 0.64, s * 0.12, 0, Math.PI); g.closePath(); g.fill(); break;
    case 'grin':    arcEye(cx - ex); arcEye(cx + ex); teeth(); break;
    case 'sleep':   line(0.1, 0.45); /* add Z sprites separately */ break;
    // …smug, stern, angry, scream, happy, worried: same primitives
  }
  return toTexture(c);
}

// One flat part = plane + basic material. alphaTest + alphaToCoverage = crisp, sortable cut-outs.
function part(tex, w, h, z = 0) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.z = z;          // layer order inside the puppet: 1 mm steps
  m.castShadow = true;       // the default shadow depth material honours map + alphaTest
  m.receiveShadow = false;   // flat characters never self-shadow
  return m;
}

// Limb: a black strip whose pivot is at its top end.
function limb(len, thick, z) {
  const geo = new THREE.PlaneGeometry(thick, len); geo.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: INK }));
  m.position.z = z; m.castShadow = true; return m;
}
```

**Rig** (H = 0.5 m, so a character is about 1.6 m tall and doors are 2.1 m):

```
Character            (Group: world position; yaw-billboarded every frame)
└─ puppet            (Group: lean, squash, shake)
   ├─ legL, legR     limb(0.45, 0.018)           pivot at hips, z = 0.000
   ├─ body           part(bodyTex, 0.32, 0.65)    z = 0.002
   ├─ armL, armR     upper limb + elbow child     pivot at shoulders, z = 0.004
   └─ head (Group)   pivot at neck,               z = 0.006
      ├─ headPlane   part(headTex, 0.5, 0.5)
      ├─ face        part(faceTex[expr], …)       z += 0.001  ← swap .material.map
      ├─ hat         part(hatTex, …)              z += 0.002
      └─ fx          sweat drop, steam puffs, Zz  (sprites)
```

```js
// Cylindrical billboard: face the camera but stay upright.
function billboard(char, camera) {
  const p = char.getWorldPosition(new THREE.Vector3());
  char.rotation.y = Math.atan2(camera.position.x - p.x, camera.position.z - p.z);
}

// Scene tint: the ONLY way light touches a character. Set it from the shot's lighting preset.
function setTint(char, hex, gain = 1) {
  char.traverse(o => { if (o.isMesh && o.material.map) o.material.color.set(hex).multiplyScalar(gain); });
}
```

Light tints (character `color` multiplier) per preset:

| Preset | Tint | Gain |
|---|---|---|
| day | `#FFFFFF` | 1.05 |
| warm interior | `#FFE2B8` | 1.0 |
| sunset | `#FFC9A0` | 1.0 |
| moonlight | `#8E9BE0` | 0.95 |
| night office | `#7F8CF0` | 0.9 |
| light-shaft overlay | `#FFD84A` | – |

For the light-shaft overlay (V3 "paradise"): add a second additive plane clipped by the head and body alpha (same texture as `alphaMap`, `blending: AdditiveBlending`, opacity 0.35). Sweep it across with the 3D light shaft.

**Shadows:**
- The billboard turns with the camera, so its shadow silhouette turns too. That's acceptable and matches the refs.
- Place the key light so the shadow falls on a nearby wall or ground. The engineer's shadow on the canyon wall (V2 0:02) is the "this is real 3D" moment.

---

## 3. The world: painted, textured, lit 3D

### 3.1 Rules shared by all variants
- **Real geometry with real parallax**: floors, walls, props, crowds, terrain. The camera flies through it.
- **Stylised, chunky proportions.** Bevelled edges, slightly oversized props, readable silhouettes. Nothing photoreal, nothing low-poly faceted.
- **Hand-painted look.** Albedo textures look brush-painted (hand-painted tiles, noise-broken colour). Roughness is high (0.7–1.0). Metals (gold dragons, brass, rails) are the only glossy things, with metalness 0.8–1 and roughness 0.25–0.4.
- **Story props are oversized and labelled.** Hero props sit at roughly 1.3–2× real scale relative to characters, so they read on a phone. Examples:
  - a big red button whose bezel label names the action
  - a key fob reading "STORAGE"
  - a period newspaper with a headline mocking the hero
  - a calendar showing the month
  - a thermometer
  - a fire alarm locked with a padlock labelled with the law it stands for
  - a breaker panel whose switches are labelled with the things being taken away (hope, A/C, lunch, Wi-Fi, work, friends)
  - a station banner promising the winner everything
- **Crowds**: InstancedMesh of simple capsule soldiers or people (V1 army, about 1,500 instances) with 2–3 colour variants and vertex wobble. Background extras can be the same 2D puppets at low resolution.
- **Backdrops**: layered painted cards beyond about 60 m: distant mountains, a city, clouds. Exponential fog fades them into the sky colour. V1's sunset hill and morning city are almost entirely painted cards.

### 3.2 Variant A: Storybook Painterly (V1)

- **Palette:** royal red #B3202A, deep blue #1F3E8C, gold #E0A93A, warm stone #CBB79A, candle orange #FFB35C, moon blue #3A4FA8.
- **Materials:**
  - `MeshStandardMaterial` with painted albedo, high roughness and a baked AO map.
  - Gold: `metalness 1, roughness 0.3, color #E8B54A`, plus an environment map (a warm interior PMREM) so the gold glints.
- **Set dressing:**
  - Gothic arches, stained-glass rose windows (emissive, intensity 1.5), velvet curtains, tufted throne.
  - Fleur-de-lis patterned carpet runners.
  - Candelabras with flame sprites.
  - Banners with crests. Terraced green hills with winding paths.
- **Hero object:** a big pale bronze jar (lathe geometry) with 8 gold dragon heads (detailed sculpted GLB) and 8 squat stone frogs. Detailed, PBR-ish, and much more "real" than the characters.
- **Explainer sets:**
  - Inside-the-jar mechanism: a cylinder interior with a ring of rods, a brass pendulum, and small round lamp discs.
  - A **geological cross-section**: horizontal strata in candy colours (orange, cream, teal, red, purple), the town sitting on top, and a jagged emissive fault line (#FFC040) glowing up through it.
- **Post:**
  - Soft bloom (0.4).
  - Warm haze. Fog for depth; mild painterly softness is fine.
  - Optional: a very light Kuwahara pass (radius 2) on world layers only, never on characters.

### 3.3 Variant B: Sunlit Stylized (V2)

- **Palette:**
  - canyon strata #C9452B / #E3772F / #F2A54A / #8E2F3A
  - sky #2F6FE0 → #BFE0FF
  - deep canyon shadow #2B2E8F
  - ballast #9C6E5A / #D2B6A0
  - teal #1F9C8C
  - mustard #D9A520
- **Canyon walls:** vertical cliffs with **banded strata**. Use vertex colours from a band function of world Y plus noise (code below). When the camera flies fast, these bands become streaks, which is a signature look.
- **The deep canyon** is a saturated blue-violet void (fog colour #2B2E8F). It gives a strong orange-against-blue complementary contrast.
- **Track:** detailed chunky pebble ballast (InstancedMesh of about 3,000 low-poly rocks in 4 tones), wooden sleepers, steel rails (metalness 0.9, roughness 0.35). There are bolted fishplates at the gaps.
- **Built world:** wooden trestles and lattice bridges under construction, cranes, a brick terminus with a glass-vault roof and a checkered blue/white floor, plank platforms, a luxury rail car with a gold-lettered company name.
- **The heat metaphor:**
  - Rails shift along an emissive **heat ramp** as the story heats up: steel → purple #6A2BD9 → magenta #E83FB4 → orange #FF9A2E → yellow-white #FFE45C.
  - Emissive intensity goes 0.3 → 2.0, with bloom picking up the hot end.
  - Add heat-shimmer steam wisps at the hottest stage.
- **Finale:** golden-hour bridge, the train's smoke plume (soft particle sprites), rails buckling into an S-curve "snake" (animated spline deformation), and a full-frame fireball (§7).

### 3.4 Variant C: Cel-Ink (V3)

The environment is drawn in the same ink language as the characters.

- **Palette:**
  - carpet blue #1E4FD6
  - wall green brick #6FC487 / #8FD8A0
  - desk grey #C9CFDD
  - white ceiling tiles #F4F6FA
  - boss wood #A0522D
  - red #D7262E
  - lamp warm #FFC98A
  - night blue #2B3BB8
  - **outline navy #1C2140** (not pure black, so characters stay the darkest ink)
- **Materials:** `MeshToonMaterial` with a 3-step gradient map. Use flat colours. Use textures only for printed things: posters, kanji scroll, signs, calendars.
- **Outlines:**
  - **Inverted hull**: constant ~3 px at 1080 width on silhouettes.
  - **Depth + normal edge pass**: 1.5–2 px for interior creases such as desk edges, door frames and chair seams.
- **Light shafts are drawn shapes**, not volumetrics: flat yellow parallelograms (#FFD84A, unlit, 60–80% opacity) projected on the wall and floor where the window light lands.

```js
// 3-step toon ramp
const ramp = new THREE.DataTexture(new Uint8Array([
  110,110,110,255,  190,190,190,255,  255,255,255,255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
const toon = (hex) => new THREE.MeshToonMaterial({ color: hex, gradientMap: ramp });

// Inverted-hull outline with constant screen-space width.
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
function addInkHull(mesh, { color = '#1C2140', px = 3, res = [1080, 1920] } = {}) {
  const g = mesh.geometry.clone(); g.deleteAttribute('normal'); g.deleteAttribute('uv');
  const smooth = mergeVertices(g); smooth.computeVertexNormals();   // smooth normals avoid cracks at hard edges
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uColor: { value: new THREE.Color(color) }, uPx: { value: px }, uRes: { value: new THREE.Vector2(...res) } },
    vertexShader: /* glsl */`
      uniform float uPx; uniform vec2 uRes;
      void main() {
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vec2 dir = normalize((projectionMatrix * vec4(n, 0.0)).xy);
        clip.xy += dir * (uPx * 2.0 / uRes) * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */`uniform vec3 uColor; void main(){ gl_FragColor = vec4(uColor, 1.0); }`,
  });
  const hull = new THREE.Mesh(smooth, mat); hull.castShadow = false; mesh.add(hull);
}
```

**Crease-edge pass.** Render a normal and depth pre-pass to a render target with `scene.overrideMaterial = new THREE.MeshNormalMaterial()` and a `DepthTexture`. Then use a `ShaderPass` that applies a Sobel filter to both buffers and multiplies the ink colour in wherever `edge > 0.3`. Exclude characters from the pre-pass (layers), because their ink is already baked.

### 3.5 Helper snippets

```js
// Strata vertex colours for canyon walls (Variant B)
const BANDS = ['#8E2F3A', '#C9452B', '#E3772F', '#F2A54A', '#D9653A', '#B23A33'].map(h => new THREE.Color(h));
function paintStrata(geo, bandHeight = 0.9) {
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const warp = Math.sin(x * 0.15) * 0.6 + Math.sin(z * 0.31 + x * 0.07) * 0.4;   // gentle wavy bedding
    const k = Math.floor((y + warp) / bandHeight);
    const c = BANDS[((k % BANDS.length) + BANDS.length) % BANDS.length];
    const shade = 0.9 + 0.1 * Math.sin(y * 7.0 + x);                                 // fine painted striation
    col.set([c.r * shade, c.g * shade, c.b * shade], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
}

// Heat ramp for rails (Variant B). heat: 0 = cold steel, 1 = white-hot.
const HEAT = ['#5A5F6B', '#6A2BD9', '#E83FB4', '#FF9A2E', '#FFE45C'].map(h => new THREE.Color(h));
function setHeat(mat, heat) {
  const f = THREE.MathUtils.clamp(heat, 0, 1) * (HEAT.length - 1), i = Math.min(Math.floor(f), HEAT.length - 2);
  mat.emissive.copy(HEAT[i]).lerp(HEAT[i + 1], f - i);
  mat.emissiveIntensity = THREE.MathUtils.lerp(0.0, 2.0, heat);
}

// Fake god-ray shaft (any variant): additive cone, no depth write.
function lightShaft({ color = '#FFE7B0', length = 12, radius = 2.2, opacity = 0.14 } = {}) {
  const geo = new THREE.ConeGeometry(radius, length, 32, 1, true); geo.translate(0, -length / 2, 0);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending,
                                            depthWrite: false, side: THREE.DoubleSide, fog: false });
  return new THREE.Mesh(geo, mat);   // aim it with .lookAt(), animate opacity ±20% for shimmer
}

// Painted sun ray-burst card (V1 hill, V2 finale): radial wedges, additive, rotate ~2°/s.
```

---

## 4. Colour and grade

- **Saturated, warm-cool complementary pairs in every frame:** red/gold vs blue (V1 hall), orange canyon vs blue void (V2), blue carpet vs green wall vs yellow light (V3), warm sconce vs night blue (V3 ending).
- **Black levels:** shadows never go to black. Lift them into a hue: violet-blue at night, warm brown indoors. The only true blacks are the character ink.
- **Grade pass** (before OutputPass):
  - saturation 1.12
  - shadow lift +0.03 toward the preset's ambient hue
  - vignette 0.25 (0.45 for night and menace)
  - film grain 0.025
- **Bloom** (UnrealBloomPass): threshold 0.8–0.9 so only emissives bloom (flames, moon, sun, hot rails, lamps, stained glass). Strength 0.2–0.6 by preset, radius 0.6.

---

## 5. Lighting: scene-by-scene recipes

Lighting is set **per shot** from a preset and can tween to the next preset over 0.5–1 s for time-of-day changes inside one shot. Intensities assume three.js r155+ physical units with `NeutralToneMapping` at exposure 1.0.

| Preset | Seen in | Sky / background | Key light | Fill / ambient | Practicals and effects | Fog | Bloom | Char tint |
|---|---|---|---|---|---|---|---|---|
| **`palace_warm`** | V1 0:00–0:26 (hall, throne, banquet) | Interior; stained glass emissive | Directional #FFD39A, 2.5, high side through windows (az 45°, el 55°) | Hemisphere sky #9BB4FF, ground #5A2A1A, 0.6 | Candle PointLights #FFB35C, 2–3, dist 4, decay 2, with flame sprites. Window shafts (`lightShaft`, opacity 0.12). | Exp2 #6B4A3A, 0.012 | 0.45 | #FFE2B8 |
| **`day_clear`** | V1 0:14 courtyard, 0:27 city gate; V2 0:00–0:47 | Gradient #2F6FE0 → #BFE0FF; puffy cloud cards | Sun #FFF4E0, 3.2, el 50°, hard shadows | Hemisphere #BFD9FF / #C98B5A, 0.9 | Clouds as soft lit sprites | Linear #CFE3FF, 60–400 m | 0.2 | #FFFFFF ×1.05 |
| **`golden_sunset`** | V1 0:30–0:32 hill, 0:46 morning, 0:56–1:04; V2 0:59–1:04 | Pink-orange gradient #F7A07A → #FFD9A8 → #B07AC8. Big sun disc emissive 4.0 plus **ray-burst card**. | Sun #FFB070, 2.5, el 8–15°, **backlight or 3/4 back** | Hemisphere #FF9EC0 / #4A2A5A, 0.7 | Haze sprites; long shadows; dust plumes (V1 morning) | Exp2 #F6A88A, 0.01 | 0.6 | #FFC9A0 |
| **`moon_night`** | V1 0:33–0:45 | Deep blue #1B2A6B → #3A4FA8; moon disc emissive 3.0 with halo | Directional moon #9DB4FF, 0.9, el 35° | Hemisphere #3A4FA8 / #1B1640, 0.5 | **Warm torches** #FF9A3C, PointLight 2.0, dist 6, with flame sprites; glowing frog eyes (emissive #FFB000); windows lit warm | Exp2 #2A3470, 0.02 | 0.5 | #8E9BE0 |
| **`mechanism_spot`** | V1 0:49–0:55 (inside the jar) | Dark blue-grey interior | SpotLight #FFF0C8, 8, angle 25°, penumbra 0.4, straight down the axis | Ambient #2E3550, 0.3 | Ring of small lamp discs (emissive) blooming; brass hot spec | none | 0.8 | n/a |
| **`diagram_glow`** | V1 1:02–1:04 (cross-section) | Sunset sky over the town | Soft frontal Directional, 1.5 | Hemisphere 1.0 | **Emissive fault line #FFC040 ×4**, animated crawling upward, sparks | light | 1.0 | n/a |
| **`desert_noon_heat`** | V2 0:36–0:58 | Day sky, slightly bleached | Sun #FFF0D0, 3.5, el 65° | Hemisphere 1.0 | Rails on the heat ramp; steam wisps; heat-haze distortion (optional screen-space ripple, strength 0.002) | – | 0.35 | #FFF6E8 |
| **`grand_interior`** | V2 0:10–0:11, 0:26–0:35 (station, rail car) | Glass vault, bright sky through it | Directional through roof, 2.5 | Hemisphere 1.0 | Pendant lamps (emissive), red velvet | slight | 0.3 | #FFF4E6 |
| **`office_flat`** | V3 0:04–0:49 | Ceiling tile panels emissive #FFFFFF ×1.2 (the light source) | Directional #FFFFFF, 1.2, nearly overhead, soft shadows (radius 4) | Hemisphere #FFFFFF / #C9D6FF, 1.4 | High-key and shadow-light. Toon ramp does the work. | none | 0.12 | #FFFFFF |
| **`window_shaft`** | V3 0:10–0:35 (the "paradise" corner) | Same as `office_flat` but walls drop to 85% | SpotLight #FFD84A, 4, from window, angle 20° | as above | **Painted yellow parallelogram decals** on wall and floor; character shaft overlay | none | 0.2 | #FFF1C0 |
| **`boss_dark_desk`** | V3 0:00–0:04 (hook) | Navy shadows, dark wood | Low practical desk light #FFE0B0, 2.5, plus red emissive button 2.0 | Hemisphere #2B3BB8 / #1A1A2E, 0.5 | Button glow blooms; quick light flicker on press | none | 0.5 | #C9D0FF |
| **`night_menace`** | V3 0:36–0:39 tower exterior, 0:50–1:00 explainer | Royal night blue #2B3BB8; city lights bokeh | **One warm wall sconce**: SpotLight #FFC98A, 6, angle 50°, penumbra 0.8, painting a warm cone on the wall | Hemisphere #3A4FE0 / #10123A, 0.6 | Emissive lamp shade; one lit window on the tower exterior | none | 0.4 | #7F8CF0 |
| **`explosion`** | V2 1:04 | Full-frame fire | n/a | n/a | Fireball: 40–80 additive billboard sprites with flipbook noise, orange #FF7A1A → yellow #FFE070 → smoke | n/a | 1.2 | n/a |

**Lighting direction rules**
- **The time of day *is* the act structure.** In V1, day turns to sunset (the inventor is exiled), then night (the warning goes unheeded), then golden morning (the disaster), then sunset (the explanation). In V3, bright office (the pleasant trap) gives way to night blue (the truth).
- **Every night scene has one warm practical** (torch, lantern, sconce, lit window) against cool ambient. That contrast is non-negotiable.
- **Rim or back light the hero object.** The jar, the dragons and the rails always catch a highlight.
- **Light moves inside shots.** Shafts shimmer, flames flicker (intensity noise ±15% at 8 Hz), and the sun ray-burst rotates slowly.

---

## 6. Camera: how it moves

### 6.1 Rig and lens
- `PerspectiveCamera` with a **vertical** FOV (9:16 makes vertical FOV the one that matters):

| Shot size | Vertical FOV | Typical distance to subject |
|---|---|---|
| Extreme wide / establishing | 60–70° | 15–60 m, often high |
| Wide | 55° | 6–10 m |
| Medium (waist up) | 45° | 2.5–3.5 m |
| Close-up (head fills 40–60% width) | 40° | 1.0–1.4 m, **wide-ish lens, close and low** |
| Insert / macro (dragon mouth, rail gap, phone) | 35–50° | 0.2–0.6 m, near the surface |

- Close-ups are shot **close with a moderately wide lens**, not from far with a long lens. The perspective stretch makes leaning characters pop (V2 boss 0:14, V3 boss 0:31).
- Camera height:
  - Default is about 1.0–1.3 m (chest height of a 1.6 m stickman), giving a slight low angle on adults.
  - Authority figures get a 15–30° low angle.
  - Macro shots hug the ground at 0.1–0.3 m.
- **No handheld shake.** Moves are smooth, eased and gimbal-like. The only shakes are impact shakes (0.15 s, 2–4 cm) on explosions, collapses and the button press.
- Depth of field is off for most shots. Use light DOF only on macro inserts (V1 dragon with candles foreground, V3 boss behind a blurred button).

### 6.2 Move library (one main move per shot)

Every shot moves. Use the duration of the narration chunk as the shot duration. Default easing is `easeInOutCubic`. Arrivals use `easeOutCubic`/`easeOutExpo`.

| Move | Spec | Ref |
|---|---|---|
| **Slow push-in** | dolly forward 8–15% of subject distance over the shot; target fixed | everywhere; V3 0:45 empty desk |
| **Pull-back reveal** | dolly back 30–60% plus slight rise, from character MS to the room or crowd; `easeOutCubic` | V1 0:05.7–0:07.3 throne room laugh |
| **Orbit / arc** | 30–45° around the hero object over 3–4 s, with a slight push and slight rise | V1 0:07.5–0:11.5 jar |
| **Tilt / pedestal down an object** | from feature A to feature B on the same object (dragon mouth → frog mouth), 1–1.5 s | V1 0:12–0:13 |
| **Crane-up reveal and back down** | start on the character MCU, rise 6–10 m and tilt down to reveal scale (the army), hold 1 s, descend back to the character | V1 0:13.6–0:17.6 |
| **Leading track** | camera backs away in front of walking characters at their speed, foreground desks or rails sliding past for parallax | V2 0:02; V3 0:05; V1 0:44 |
| **Lateral follow / pan** | follow a character across frame, then *keep going* to land on what they left behind | V3 0:43–0:45 ("he's gone") |
| **Push through a frame** | push between two foreground characters, or through bars or a doorway, toward the subject | V1 0:37–0:39 portcullis; V3 0:47.6–0:49 coworkers to door |
| **Snap punch-in** | 0.15–0.25 s dolly or FOV jump from wide to close on the hook object (`easeOutExpo`), maybe a 2-frame motion blur | V3 0:00 red button |
| **Follow-the-action tilt** | the character is launched upward; camera tilts up with them through the ceiling, then back down | V3 0:01–0:02 |
| **Flight transition** | **one continuous fast fly-through linking locations**: low over the ground, along a cliff, past a structure, over a desert to the destination. Speed ramp: accelerate 0.3 s, **cruise at 25–60 m/s with heavy motion blur**, decelerate into the destination framing over 0.6 s. Total 1.5–5 s. Replaces cuts when the story changes place. | V2 0:03–0:11; V2 0:59–1:01 |
| **Vertigo tilt-down** | from a horizontal view, tilt 60–80° down into the abyss beneath a character on a beam | V2 0:07–0:08 |
| **Overhead rotate** | top-down at 3–5 m, rotating 5–10° and descending slightly | V3 0:20 sunbathing; V3 0:08 desk |
| **Ride-along** | camera mounted just above the rails or moving vehicle, pointing forward | V2 0:59–1:02 bridge to snake |
| **Static plus internal motion** | rare. Only when the subject moves a lot (running at the camera, falling train) or for a held beat. Keep a 1–2% drift anyway. | V1 0:36 night; V3 0:43 |

```js
// Deterministic camera move: sample by shot-local t ∈ [0,1]. No real-time clocks anywhere.
const ease = {
  inOutCubic: t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2,
  outCubic:   t => 1 - Math.pow(1 - t, 3),
  outExpo:    t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
};
function samplePath(cam, { path, target, fov, easing = 'inOutCubic' }, t) {
  const k = ease[easing](t);
  cam.position.copy(path.getPointAt(k));               // path: THREE.CatmullRomCurve3 ('centripetal')
  cam.lookAt(target.getPointAt ? target.getPointAt(k) : target);
  if (fov) { cam.fov = THREE.MathUtils.lerp(fov[0], fov[1], k); cam.updateProjectionMatrix(); }
}
// Flight speed ramp: remap t so the middle 60% covers ~85% of the path.
const flightRamp = t => { const a = 0.2; return t < a ? 0.075 * (t / a) ** 2 / 1
  : t > 1 - a ? 1 - 0.075 * ((1 - t) / a) ** 2 : 0.075 + (t - a) * (0.85 / (1 - 2 * a)); };
```

### 6.3 Motion blur
Fast flights carry **strong, real motion blur**: streaked strata, smeared desert. Render offline with **sub-frame accumulation**:
- Use 8–16 subframes per output frame across a 180° shutter (half the frame interval).
- Average them into a float render target.
- Use 1 subframe for normal shots.

See §11.4.

---

## 7. Shot direction: grammar

### 7.1 Core rules
1. **One picture per idea.** Split narration into clauses. Each clause or noun phrase that names something visible gets a shot, or a move that lands on it. Shot changes fall on clause boundaries, usually on a comma or full stop in the captions.
2. **Show it literally, then make it funny.** Use visual puns on the narration, for example:
   - "not even a ripple" becomes a top-down shot into the emperor's goblet
   - "pops his head in" becomes the boss's face sliding into the door frame, huge
   - a promise of nothing becomes a gift box that opens empty
3. **Scale ladder.** Alternate sizes. Never put two shots of the same size and angle back to back. A typical run: ECU object → MS character → wide reveal → CU reaction.
4. **Hero object first, early.** Spend a 3–5 s orbit on the central object in the first 15 s so the audience knows it (the jar, the gap, the button).
5. **Mockery gets a lean-in close-up.** Whoever ridicules the hero is shot close, low and wide-lensed, leaning into the camera, with a laugh or smug face (V1 guards 0:41, V2 boss 0:14, V3 boss 0:31).
6. **Foreground framing for tension.** Shoot over a huge foreground head (V3 0:16), through bars (V1 0:37), past foreground coworkers (V3 0:48), or past a foreground dragon head (V1 0:33).
7. **Inserts for evidence.** Calendar, clock, thermometer, newspaper headline, phone screen, caliper on a gap. Shoot them 0.6–1.5 s, square to the lens, with text legible.
8. **Time skips get an establishing beat with a lighting change**: the sunset hill, a tower at night with one lit window, the morning city.
9. **Explanation = go inside or cut away.** The mechanism reveal moves the camera *inside* the object (V1 jar interior) or into an X-ray cross-section (V1 strata). Use macro on the physical change (V2 gap closing).
10. **Climax = biggest scale plus the fastest shots.** Shots shorten toward the end (≈1 s). The final image is the largest consequence: the city collapsing, the fault line glowing under the empire, the bridge buckling into an explosion, or the last push-in on the door sign that is now about *you*.

### 7.2 Pacing targets

| Section | Avg shot length | Notes |
|---|---|---|
| Hook (0–4 s) | 0.5–1.0 s | 3–6 images; snap moves |
| Setup (4–15 s) | 2–4 s | the hero-object orbit, the scale reveal |
| Rising middle (15–45 s) | 1.5–3 s | ridicule, failure, time skips |
| Payoff (45–end) | 1–2 s | inserts plus a final big image |

### 7.3 Composition in 9:16
- The subject sits in the **centre column**. Faces sit in the 25–55% height band.
- Depth staging: foreground element, then character in the mid-ground, then the hero background (throne, canyon, gate).
- Vertical moves (crane, tilt, pedestal) carry the 9:16 frame best. Lateral pans read narrow, so use them only to follow.
- Leave the caption band (64–76%) readable. A busy body there is fine because captions have a heavy outline. Avoid faces there.

---

## 8. Edit rhythm and transitions

| Transition | When | Spec |
|---|---|---|
| **Short dissolve** (default) | between most shots, especially location or time changes | **8 frames (0.27 s)**, linear mix, range 6–10 frames. Starts on the last word of the outgoing clause. |
| **Hard cut** | comedic snap, reaction, punchline, the hook's quick images, the final explosion | on the stressed word |
| **Flight** | changing location while keeping momentum | §6.2; no cut at all |
| **Graphic flash** | rare: whip to a UI graphic (V3 0:25 empty-mailbox icon) | 2-frame white, then the graphic |
| **Impact cut** | disaster | hard cut to a full-frame fireball or dust (V2 1:04, V1 0:47) |

- **No fade from or to black.** The video starts mid-scene and ends on the last word. Leave 0.2–0.4 s of tail at most.
- **No title cards, progress bars, logos or CTAs** were observed.

---

## 9. Captions

| Property | Value |
|---|---|
| Content | the exact narration words, **with punctuation** (commas and periods are shown), sentence case as spoken |
| Chunking | 1–3 words, max ~16 characters; break after punctuation; keep tight noun phrases together ("a giant", "the emperor", "in the world,") |
| Timing | each chunk shows from its first word's start until the next chunk starts; no gaps; no lead-in |
| Font | heavy rounded-geometric sans: **Montserrat ExtraBold/Black** is the closest free match (alt: Poppins Bold) |
| Size | ≈60 px at 1080 width (cap height ≈42 px). Small and tidy, not meme-huge. |
| Colour | white #FFFFFF; **black outline 4–5 px**; soft drop shadow (2 px, 40% black) |
| Position | horizontally centred; **vertical centre ≈ 70% of height (y ≈ 1345 px)**; raise to ≈33% only when the lower frame holds the key action |
| Animation | none visible at 5 fps sampling: cards snap on and off. Optional 2-frame pop (scale 0.92 → 1). |

Burn in with ffmpeg ASS (crisper than rendering in WebGL):

```
[Script Info]
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV
Style: Cap,Montserrat ExtraBold,60,&H00FFFFFF,&H00000000,&H66000000,-1,1,4.5,2,5,60,60,0
[Events]
Format: Layer, Start, End, Style, Text
Dialogue: 0,0:00:00.00,0:00:00.42,Cap,{\pos(540,1345)}He sawed
```

```python
# words: [{"w": "He", "start": 0.00, "end": 0.12}, ...] from TTS alignment or WhisperX
def chunk(words, max_words=3, max_chars=16):
    out, cur = [], []
    for w in words:
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        if w["w"][-1] in ",.?!:;" or len(cur) >= max_words or len(text) >= max_chars:
            out.append(cur); cur = []
    if cur: out.append(cur)
    return [{"text": " ".join(x["w"] for x in c), "start": c[0]["start"],
             "end": (out[i + 1][0]["start"] if i + 1 < len(out) else c[-1]["end"] + 0.3)}
            for i, c in enumerate(out)]
```

---

## 10. Script: how it's written

### 10.1 Voice and numbers
- About **220–235 words for 60–65 s**, which is **≈3.6 words/s**. Energetic storyteller delivery, no pauses longer than about 0.3 s.
- Narration is mostly **third person, past tense** (V1). It can also be **present tense** (V2), or **second person "you" with "Imagine…"** (V3), which pulls the viewer into the victim's seat.
- **Short sentences** of 4–12 words. Many start with a conjunction: *And, But, So, Then, Now, Still, Meanwhile*.
- **Concrete specifics in every sentence**: exact numbers (eight dragons, a fixed distance in feet, a three-year stint, a 6 o'clock clock-out), tangible objects, physical comparisons (a gap the width of a finger, then of a coin, then of a sheet of paper).
- **Characters speak in one-liners.** Each video has 1–3 lines of direct quoted dialogue. They are always mockery or a smug order from the antagonist, and always short enough for 2–3 caption cards.
- Use plain words. No jargon until the explanation, and then only one term.

### 10.2 The beat formula (≈62 s)

| # | Beat | Time | What it does | Pattern |
|---|---|---|---|---|
| 1 | **Paradox hook** | 0–4 s | One or two sentences. Either a strange action plus an ominous instruction, or an impossible claim followed by "but something worse". Must contain a concrete object or number. | *[Person] did [weird specific thing]. / [Thing] is impossible, but [something worse].* |
| 2 | **Immediate dismissal** | 3–6 s | The authority or crowd laughs or scoffs. | *The whole [group] [laughed / scoffed].* |
| 3 | **"You see," context** | 5–15 s | Explain the setup, the object or the competition in 2–3 sentences, plus the stakes. | *You see, [setup]. And whoever [wins] gets [everything].* |
| 4 | **Why the authority won't listen** | 12–20 s | Status, power or pride (the biggest army, the boss's railroad). Often a quoted insult. | *But [authority] had [power] and wasn't about to [listen].* |
| 5 | **False failure / the rival wins** | 17–35 s | The hero's thing seems to fail or look silly; the conventional way looks better. Ridicule escalates (they laughed even harder; newspapers give it a nickname; everyone switches). Hero is exiled or isolated. | *Weeks later, [false alarm / rival success]. Now they [mock harder].* |
| 6 | **Time skip plus escalation triplet** | 32–50 s | Rule of three, rising: one, then another, then all of them; or a measurement shrinking across three dates. A second callback taunt from the antagonist goes here. | *Then [1]. Then [2]. Then [all at once].* |
| 7 | **The turn** | 45–55 s | The disaster or reveal happens at the largest scale. | *The next morning, [catastrophe].* / *Then, one Monday, [he's gone].* |
| 8 | **Mechanism / "You see," explanation** | 48–62 s | 2–4 causal sentences explaining *why*, the science or the system. Physical and visual. | *Inside [object] was [mechanism]. [Small cause] → [visible effect].* |
| 9 | **Button line** | last 2–3 s | Re-frame at maximum scale or with a chilling generalisation. **Ends the video.** | *One [signal] meant [small]; all of them meant [huge].* / *because nobody can [X] forever.* |

V2 shows a variant: the explanation is shown *during* beat 6 (the gaps visibly shrinking with heat), so the video ends on the disaster itself with no explanation after it.

### 10.3 How the three references map onto the formula (paraphrased)
- **V1.**
  1. An inventor rigs balls in dragons' mouths and tells the emperor to flee if one ever falls.
  2. The court laughs.
  3. The device is explained.
  4. The emperor, with the world's largest army, refuses to fear a jar.
  5. A ball falls with no visible quake, the mockery doubles, and the inventor is exiled with his jar to a hill.
  6. At night one ball falls, then another, then all eight. He runs to the gates; guards mock him with a callback joke.
  7. Morning: the palace is rubble.
  8. Inside the jar is a pendulum mechanism.
  9. The button scales the signal to the biggest quake ever, right beneath them.
- **V2.**
  1. A young engineer cuts deliberate gaps into his rails.
  2. His boss goes purple.
  3. Two companies race across a canyon for the country's business.
  4. The boss orders the gaps closed; the engineer refuses.
  5. The rival lays perfect seamless rails and wins. The press nicknames our line after its clatter, and passengers switch.
  6. Summer: the gaps shrink across three dates; the boss gloats.
  7. On the hottest day the gaps finally close.
  8. Meanwhile the perfect rails groan.
  9. Button: the perfect railroad snakes sideways as a train rolls on.
- **V3.**
  1. You can't be fired in Japan, but companies found worse.
  2. (The smile of the boss replaces the laugh.)
  3. Imagine being walked to a room with no work. Your new job is nothing.
  4. (Your own delight replaces the authority's dismissal.)
  5. At first it's paradise. Then you are isolated piece by piece: stares, no email, your desk reassigned, a sweet weekly check-in.
  6. A veteran in the corner seems happy, so you join him.
  7. One Monday, he's gone.
  8. You see, the law forbids firing but not misery.
  9. Button: nobody can do nothing forever.

### 10.4 Writing checklist
- [ ] Frame 0 and word 0 carry the hook. No greeting, no "did you know".
- [ ] Hook names a concrete object or number.
- [ ] Someone mocks or dismisses the hero, with at least one quoted line.
- [ ] The hero appears to be wrong for most of the video.
- [ ] One escalation triplet.
- [ ] A time skip phrase ("Weeks later", "Then summer comes", "One Monday").
- [ ] The mechanism is explained visually in 2–4 sentences, after or alongside the payoff.
- [ ] The last line is the biggest scale or the coldest truth. Then stop.
- [ ] Every sentence can be drawn. If a sentence can't be pictured, rewrite it.
- [ ] 210–235 words.

### 10.5 Original example script (to show the formula, not taken from the refs)

> He told the doctors to wash their hands, and they locked him away for it. You see, in 1840s Vienna, mothers in one maternity ward were dying five times more often than in the ward next door. The only difference? One ward was run by doctors who came straight from the autopsy room. So the young doctor put a bowl of chlorine water at the door and made everyone scrub. "A gentleman's hands are clean," the chief surgeon laughed. But within a month, deaths dropped. Then they dropped again. Then almost to zero. Did anyone thank him? No. The hospital refused to renew his post. His colleagues called it superstition. And when he wrote angry letters calling them murderers, they tricked him into visiting an asylum and never let him leave. He died there two weeks later. Twenty years on, a French chemist peered through a microscope and found what the doctor never could: tiny living germs, riding on every unwashed hand. You see, the bowl worked because it killed what nobody could see. Today, every hospital on Earth has a sink by the door, and almost nobody knows his name.

(≈200 words. Lengthen to about 225 with one more concrete detail or one more taunt line.)

**Matching shot plan, first 12 s** (shot-director format):

| # | In | Beat / purpose | Size · angle · lens | Subject action | Move | Start → end | Holds | Cut cue | Dur |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 | Hook: the object | ECU · 30° down · 40° | doctor's ink-line hands dip into a glowing basin | snap punch-in, then slow push | basin rim → water surface | basin centred, warm lamp | "hands" | 1.2 |
| 2 | 1.2 | Hook: consequence | MS · eye level · 45° | doctor (stickman, white coat) pulled away by 2 guards, `scream` face | pull back 20% | doctor MS → asylum door in frame | night blue plus one warm lantern | "for it." hard cut | 1.6 |
| 3 | 2.8 | Context: place | Extreme wide · high · 65° | 1840s city, cathedral spire, snow | crane down | skyline → hospital façade | painted backdrop cards | dissolve on "Vienna" | 2.4 |
| 4 | 5.2 | Stakes | Wide · overhead · 55° | two wards side by side, one much darker | overhead rotate 8° | – | `palace_warm` left, cold right | "next door." | 2.6 |
| 5 | 7.8 | The difference | MS tracking · 1.1 m · 45° | doctors walk from the autopsy room to the ward, wiping hands on coats | leading track backward | door A → ward B | ward sign legible | dissolve "autopsy room." | 2.6 |
| 6 | 10.4 | The fix | Insert · 45° down · 40° | chlorine basin set at the door, label "CHLORINE" | orbit 30° | – | label square to lens | "scrub." | 1.6 |

---

## 11. Build pipeline in three.js

### 11.1 Project layout
```
/src
  main.js            renderer, composer, frame stepping, window.renderFrame(n)
  timeline.js        loads shots.json, maps frame → shot + local t (word-anchored)
  characters/        puppet.js, faces.js, costumes.js (canvas drawing), rig presets
  sets/              palace.js, canyon.js, office.js … (each exports build(scene) and named camera marks)
  lighting.js        presets from §5 plus a tween between presets
  post.js            bloom, grade, crossfade, outline pass, motion-blur accumulator
/assets              GLBs (hero props), painted textures, backdrop cards
/vo                  narration.wav + words.json (word timestamps)
/render              frames/*.png → out.mp4
```

### 11.2 Word-anchored shot list (`shots.json`)
Anchor shots to **word indices**, not seconds, so re-voicing re-times everything automatically.

```json
{
  "fps": 30, "size": [1080, 1920],
  "shots": [
    {
      "id": "s03_jar_orbit",
      "fromWord": 18, "toWord": 33,
      "set": "palace", "lighting": "palace_warm",
      "camera": { "move": "orbit", "target": "jar", "radius": [5.5, 4.6], "arcDeg": [-20, 22],
                  "height": [1.4, 1.8], "fov": [50, 46], "easing": "inOutCubic" },
      "cast": [ { "who": "inventor", "mark": "jar_left", "anim": "idle", "face": "neutral",
                  "cues": [ { "word": 24, "face": "smug" } ] } ],
      "fx": [ { "type": "candleFlicker" } ],
      "transitionIn": { "type": "dissolve", "frames": 8 },
      "motionBlur": 1
    }
  ]
}
```

Rules for the timeline:
- A shot's start is the start time of `fromWord` minus 2 frames.
- Its end is the start of the next shot. A dissolve overlaps the last 8 frames.
- Character cues (face swaps, gestures) fire on word starts.

### 11.3 Renderer and post

```js
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uSat: { value: 1.12 }, uVig: { value: 0.25 },
              uLift: { value: new THREE.Color('#1B1640').multiplyScalar(0.03) },
              uGrain: { value: 0.025 }, uFrame: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uSat, uVig, uGrain, uFrame; uniform vec3 uLift; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uFrame * 0.618) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, uSat) + uLift * (1.0 - l);
      float d = distance(vUv, vec2(0.5)); c *= 1.0 - uVig * smoothstep(0.35, 0.85, d);
      c += (h(vUv * 1000.0) - 0.5) * uGrain;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

function makeComposer(scene, camera, preset) {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const c = new EffectComposer(renderer, rt); c.setPixelRatio(1); c.setSize(W, H);
  c.addPass(new RenderPass(scene, camera));
  c.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), preset.bloom, 0.6, 0.85));
  const grade = new ShaderPass(GradeShader); c.addPass(grade);
  c.addPass(new OutputPass());
  return c;
}
```

**Crossfade.** Render the outgoing and incoming shots each through a composer with `renderToScreen = false` and **without** an OutputPass. Mix them in a final quad, then apply one OutputPass:
```glsl
uniform sampler2D tA, tB; uniform float uMix; varying vec2 vUv;
void main(){ gl_FragColor = mix(texture2D(tA, vUv), texture2D(tB, vUv), uMix); }
```
`uMix = (frame - dissolveStart) / 8`. Both shots keep animating during the overlap.

### 11.4 Motion-blur accumulation (offline)

```js
// For frame n: render K subframes across a 180° shutter and average them.
function renderFrameBlurred(n, K, renderAt /* (timeSec) => renders shot to composer.readBuffer */) {
  accumulator.clear();
  for (let i = 0; i < K; i++) {
    const t = (n + (i / K) * 0.5) / FPS;            // 0.5 = 180° shutter
    renderAt(t);                                    // full scene + post (without OutputPass)
    accumulator.add(composerTexture, 1 / K);        // additive blend into a float RT
  }
  accumulator.present();                            // OutputPass → canvas
}
// Use K = 1 for normal shots, 8–16 for flights and snap moves (the shot's "motionBlur" field).
```

### 11.5 Deterministic offline capture (Playwright plus ffmpeg)
Never use `requestAnimationFrame` timing for final renders. Expose `window.renderFrame(n)` and step it from Playwright (installed: Python 3.13, `python -P`):

```python
import asyncio, base64, pathlib
from playwright.async_api import async_playwright

async def main(url, total_frames, out="render/frames"):
    pathlib.Path(out).mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=gl", "--enable-gpu", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        await pg.goto(url); await pg.wait_for_function("window.ready === true")
        for n in range(total_frames):
            data = await pg.evaluate(f"window.renderFrame({n})")   # returns canvas.toDataURL('image/png')
            pathlib.Path(f"{out}/{n:05d}.png").write_bytes(base64.b64decode(data.split(",")[1]))
        await b.close()

asyncio.run(main("http://localhost:5173/?render=1", 30 * 63))
```

```powershell
ffmpeg -y -framerate 30 -i render/frames/%05d.png -i vo/mix.wav -vf "ass=render/captions.ass" -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -c:a aac -b:a 192k -shortest render/out.mp4
```

### 11.6 Sound (not verified from the refs)
Only the captions were analysed, not the audio. The auto-captions mark **background music** throughout. The voice, the music style and any sound effects were **not checked**. Suggested defaults:
- an energetic narrator at about 215 wpm with word timestamps (TTS alignment or WhisperX)
- a light, quirky orchestral or pizzicato bed at −22 LUFS under the voice, ducking 4 dB on dialogue lines
- sparse SFX only where the story turns on a sound (a ball dropping, rail clatter, the button click, the explosion)

Listen to the refs and update this section.

---

## 12. Per-video shot breakdowns

Read these with the contact sheets in `refs/`.
- Size abbreviations: ECU (extreme close-up), CU (close-up), MCU (medium close-up), MS (medium shot), WS (wide shot), EWS (extreme wide shot), OTS (over-the-shoulder).
- Transitions: D = dissolve, C = cut, F = flight.

### V1: Storybook Painterly (palace, exile, quake)

| In | Shot | Size · angle | Move | Light | Out |
|---|---|---|---|---|---|
| 0:00 | Inventor beside the bronze jar, touching a dragon | MS · eye | slow push | palace_warm | C |
| 0:01 | Gold dragon head with ball in jaw, candle flames in foreground | ECU macro | slight arc | palace_warm, DOF | C |
| 0:02 | Emperor flanked by guards before the throne, jar lid in foreground | WS · OTS-of-object | push | palace_warm | C |
| 0:03 | Inventor serious, then wide-eyed on the warning word | MS | static drift; face swap | palace_warm | C |
| 0:05 | Throne: emperor and guards burst out laughing | MCU → WS | **pull-back reveal** | palace_warm | D |
| 0:07.5 | The jar: 8 dragons, frogs, hall behind | WS · low | **orbit ~40° plus push** | palace_warm, gold glints | — |
| 0:12 | Dragon mouth → frog's open mouth | CU | **tilt/pedestal down** | palace_warm | D |
| 0:13.6 | Emperor on balcony → huge army in courtyard → back to emperor | MCU → EWS → MCU | **crane up and down** | day_clear | D |
| 0:18 | Ball falls in the hall; inventor startled, nothing happens | MS | push | palace_warm | C |
| 0:20 | Top-down into the emperor's goblet: his reflection, no ripple | ECU overhead | slow push | warm | C |
| 0:21 | Emperor on throne, unimpressed | MCU · low | push | palace_warm | C |
| 0:23 | Banquet table, courtiers laughing | WS | lateral drift | palace_warm, candles | C |
| 0:24 | Emperor laughing with tears, then smug: "most expensive toy" | MCU · low | slight dutch shifts | palace_warm | D |
| 0:27 | City gate: inventor thrown out, then jar dragged through | WS · eye | push | day_clear | D |
| 0:30 | Inventor hauls jar on cart up hill; giant sun ray-burst | WS · low | slow track | **golden_sunset** | D |
| 0:32 | Lonely camp on hill, campfire, castle backdrop | WS | push | dusk | D |
| 0:33 | Inventor asleep ("Z z") in foreground, dragon head behind | CU · OTS | drift | **moon_night** | C |
| 0:34 | A ball drops; frogs' eyes glow; inventor wakes | MS | push | moon_night | C |
| 0:36 | Wide: inventor between the jars, all eight drop | WS | static, birds fly | moon_night | D |
| 0:37 | Portcullis with torches: inventor runs up behind the bars, face fills them | WS → CU | **push through frame** | moon_night plus torches | D |
| 0:41 | Wall-walk: guard leans into lens mocking, second guard behind | CU · low, wide lens | pan follow | moon_night | C |
| 0:44 | Inventor trudges back up the road with lantern | MS | leading track | moon_night | D |
| 0:46 | Golden morning: inventor on hill, city distant | WS | push | golden (morning) | C |
| 0:47 | Palace collapses: dust plume, birds | EWS | static plus shake | golden haze | D |
| 0:49 | Inside jar looking up: pendulum and 8 rods, lamps | ECU · straight up | rotate plus push | **mechanism_spot** | C/D |
| 0:53 | Pendulum swings into a rod | ECU | follow | mechanism_spot | C |
| 0:56 | Dragon jaw snaps open; ball drops into frog | CU | tilt down | golden_sunset | C |
| 0:58 | Distant mountain range: nudge from far away | EWS | slow push | golden haze | D |
| 1:00 | Jar on hill, all balls dropping | WS · low | push | golden_sunset | C |
| 1:02 | **Cross-section** of strata under the town, fault line glowing upward | EWS diagram | slow push/rise | **diagram_glow** | END |

### V2: Sunlit Stylized (canyon railroad)

| In | Shot | Size · angle | Move | Light | Out |
|---|---|---|---|---|---|
| 0:00 | Engineer sawing a gap in the rail; train headlight approaching in a red canyon | MCU · low | push | day (canyon shade) | C |
| 0:02 | Engineer walks the rails; **his shadow on the strata wall** | MS | **leading track** | day_clear | — |
| 0:03 | Train thunders past in foreground; camera rises onto it | MS → aerial | **F (flight start)** | day_clear | F |
| 0:04 | Along the canyon wall (strata streaks) → trestle under construction → crane | EWS | **flight, motion blur** | day_clear, blue void | F |
| 0:07 | Worker on a beam → tilt down into the bottomless canyon | WS → down | **vertigo tilt** | day_clear | F |
| 0:09 | Low over the desert to a distant city | EWS | flight, speed ramp | day_clear | F |
| 0:10 | Arrive at the glass-vault station; tycoon in top hat with money bags under the winner-takes-all banner | WS → MS | decelerate, push | grand_interior | D |
| 0:12 | Workers on a beam over the canyon, youngest at the end | WS | slow drift | day_clear | D |
| 0:13.6 | Boss on the tracks | WS · low | arc | day_clear | C |
| 0:14 | Boss leans into lens; finger-wide gap in foreground | CU · very low, wide lens | push | day_clear | C |
| 0:16 | Boss with cane, unimpressed | MS · low | static drift | day_clear | C |
| 0:17 | **Face goes purple**, steam puffs | MCU | push | canyon | C |
| 0:19 | Two-shot: engineer vs fuming boss | MS | drift | day_clear | C |
| 0:21 | Ground-level gap macro: he won't close one | ECU macro | push | day_clear | D |
| 0:22 | Rival crew laying seamless rails on a plank bridge; crane | WS · high | crane | day_clear | C |
| 0:23 | Rival conductor | MCU · low | push | day_clear | C |
| 0:24 | Marble rolls along smooth seamless rail | macro | track | day_clear | C |
| 0:25 | Tycoon strolls down the finished track | WS | leading track | day_clear | C |
| 0:26 | Luxury car exterior → red-velvet interior, tycoon sipping tea | MS | push through window | grand_interior | D |
| 0:29 | Our line: passenger jolting at the window, sweat, spilled drink | CU | rattling camera (only "shake" use) | warm interior | C |
| 0:31 | Station: man reading a newspaper; push to its headline mocking our line | MS → insert | **push to headline** | grand_interior | C |
| 0:34 | Station crowd switching trains, big clock, "all aboard" sign | WS | pan | grand_interior | D |
| 0:36 | Insert: thermometer and May calendar on a toolbox | ECU | push | desert_noon_heat | C |
| 0:37 | Engineer with wrench, wiping sweat | MS | drift | desert_noon_heat | C |
| 0:38 | Gap macro with caliper; rail colour ramps purple → pink → orange → yellow; coin, then paper | ECU macro | slow push | **heat ramp** | C |
| 0:44 | Boss gloats over the engineer, cane pointing | MCU two-shot · low | push | desert_noon_heat | C |
| 0:48 | Rival bridge: seamless rails to the horizon, tycoon under umbrella | WS · rail height | push | day | C |
| 0:50 | Rails glowing purple and pink, groaning | macro along rail | track | heat ramp | C |
| 0:52 | Tycoon relaxing under umbrella | MS | push | day | D |
| 0:54 | Engineer sweating; then standing calm on his line as his gaps close (white-hot) | MCU → MS | push | heat ramp max, steam | C |
| 0:58 | Engineer smiling: rail touching rail | MS | drift | day_clear | D |
| 0:59.4 | Sunset bridge: fly onto the tracks; train approaches; **rails buckle into a snake** | EWS → ride-along | **flight plus ride-along** | **golden_sunset** | D |
| 1:03 | Side view: train goes off the bent bridge | EWS | static | golden_sunset | C |
| 1:04 | Full-frame fireball | — | shake | explosion | END |

### V3: Cel-Ink (office)

| In | Shot | Size · angle | Move | Light | Out |
|---|---|---|---|---|---|
| 0:00 | Big red button on a desk; a stick presses it | WS → CU | **snap punch-in** | boss_dark_desk | C |
| 0:01 | Employee ejected through the ceiling in his chair | MS | **tilt up following** | office (blue) | C |
| 0:02 | Button again, now darker | CU | push | boss_dark_desk | D |
| 0:03 | Boss behind the button, grinning, dangling a storage-room key fob, glint | MCU | push | wood office, warm | D |
| 0:05 | Boss walks the employee past the desks | MS | **leading track**, desks in foreground | office_flat | C |
| 0:07 | The career-room door opens; employee's head in foreground | OTS | push | office_flat | C |
| 0:08 | Top-down: bare desk with tape outline where the computer was | overhead | descend | office_flat | D |
| 0:09 | Clock insert | ECU | – | office_flat | D |
| 0:10 | Corner guy, feet up, scrolling his phone in the yellow shaft | MS | push | **window_shaft** | C |
| 0:14 | Boss in doorway presents a gift box; it opens empty | MS · low | push | office_flat | C |
| 0:16 | OTS: huge back-of-head foreground, boss at the door | OTS | push | office_flat | D |
| 0:18 | Top-down phone showing pay → push in | insert | **crane down/push** | office_flat | C |
| 0:19 | Employee's face lights up | CU | static drift | window_shaft | D |
| 0:20 | Overhead: both sunbathing in the shaft with sunglasses | overhead | rotate | window_shaft | D |
| 0:22 | Coworkers stare as you pass | MS | tracking | office_flat | C |
| 0:24 | Phone: empty inbox → 2-frame flash → mailbox icon | insert | – | UI | C |
| 0:26 | Your old desk with someone else's family photo | MS | push | office_flat | C |
| 0:29 | Calendar page flips to Friday | ECU | – | office_flat | C |
| 0:30 | Boss's head pops round the door frame, huge grin | CU · wide lens | **push** | office_flat | D |
| 0:33 | Corner guy, 3 years, blissfully reclined | MS | arc | window_shaft | D |
| 0:36 | Exterior night tower, one warm lit window | EWS | crane down | **night_menace** | D |
| 0:40 | You and the corner guy, drinks, feet up | MS → MCU | push | window_shaft | C |
| 0:43 | Monday: you walk in; he's gone; camera continues to his empty desk | WS | **pan follow, then land on the desk** | office_flat (cooler) | D |
| 0:45 | Empty desk, chair pushed in, cleared | MS | slow push/arc | office_flat cool | D |
| 0:47.6 | Between two staring coworkers to the career-room door | MS | **push through frame** | office_flat | D |
| 0:50 | Night-blue explainer: boss under a warm sconce; fire alarm padlocked with the law | MS / insert | push | **night_menace** | C |
| 0:54 | Boss switches off breakers labelled with your life; lucky-cat figurine | MS | push | night_menace | C |
| 0:58 | Boss's face goes shocked or grim | MCU | push | night_menace | C |
| 0:59 | Final push-in: door window shows *you* alone at the desk; the career-room sign | CU | **push-in** | night_menace | END |

---

## 13. Final checklist (run before rendering)

**Look**
- [ ] Characters are flat cut-outs: baked ink outline, no shading, scene tint applied, cast shadows on, receive shadows off.
- [ ] Every character has a distinct hat or hair silhouette and costume colour, and faces come from the expression library.
- [ ] The world is real 3D with parallax; the hero object is more detailed and "real" than anything else.
- [ ] At least one story-joke written as diegetic text in the world.
- [ ] The variant (A/B/C) is consistent across the whole video; outlines on the environment only in C.

**Light**
- [ ] Each beat has a named lighting preset; the time of day changes at least twice.
- [ ] Night scenes have one warm practical against cool ambient.
- [ ] Bloom only on emissives; no crushed blacks.

**Camera and edit**
- [ ] Every shot has one main move with start, end, easing and duration.
- [ ] A hero-object orbit in the first 15 s; a scale reveal (crane or flight) in the first 20 s.
- [ ] At least one flight transition with motion blur, or a push-through-frame.
- [ ] No two consecutive shots at the same size and angle.
- [ ] Default dissolve 8 frames; hard cuts on punchlines; no fades to black.
- [ ] Shots shorten toward the climax; the last frame is the biggest consequence.

**Script and captions**
- [ ] 210–235 words; hook in the first sentence; mockery line; triplet; time skip; mechanism; button line.
- [ ] Captions: 1–3 words, punctuation kept, white heavy sans, 4–5 px black outline, centred at 70%.
- [ ] Frame 0 is a composed poster frame; video ends within 0.4 s of the last word.

---

### Confidence notes
- **Measured from the files:** resolution, fps, durations, word counts and pace, caption position and size, dissolve length (≈1 frame at 5 fps sampling, so 6–10 frames), shot timings.
- **Estimated by eye:** all hex colours, light intensities, FOVs, outline widths and animation rates. Tune them against `refs/`.
- **Not analysed:** audio (voice, music, SFX), exact font, sub-0.2 s animation timing. A pass with the `watch` skill on Gemini, or listening to the refs, would close these gaps.
