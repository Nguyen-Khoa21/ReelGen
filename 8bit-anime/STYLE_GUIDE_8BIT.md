# 8-bit body-repair shorts: complete style guide for three.js

How to recreate the "8 BIT SCIENCE" look: a pixel-art body part gets hurt, the camera dives into the wound, and a cutaway shows the anatomy of the problem and how it heals. No narrator. On-screen pixel text explains it, a console-style chiptune drives it, and every action has its own sound.

**References studied**

| Ref | Title | Length | Size / fps | Problem |
|---|---|---|---|---|
| V1 | [How Scrapped Knee Work](https://www.youtube.com/shorts/2oRC6xMmlgc) | 26.7 s | 1080×1920, 60 fps | Scraped knee |
| V2 | [How Hematoma Work](https://www.youtube.com/shorts/LWS1oNniKyU) | 24.0 s | 1080×1920, 60 fps | Shin hits a step: bruise and cracked bone |
| V3 | [How eye bruise work](https://www.youtube.com/shorts/Gv6whZD6Sik) | 26.1 s | 720×1280, 30 fps | Mallet to the face: black eye |

**Folder:** everything for this channel is in `8bit-anime/`. All paths in this guide start from there, and commands are run from there.

**The one kit to copy:** `cleave_8bit/`. It is the only 8-bit code folder kept in the project. Further characters live inside it, in `cleave_8bit/cast/` (2.7, 2.8).

**First sample built from this guide:** "How a Stab Wound Works", 24.2 s. Finished video: `videos/stab-wound/video.mp4`. Its code folder, `demo_8bit/`, was removed after delivery, and "the sample" below means that film. Most code quoted here comes from it. For an everyday injury (leg, knife, kitchen), bring the folder back from Git with `git restore --source 94afe0d -- demo_8bit`, and remove it again when the video is done (15.6).

**Approved look (22 December 2026).** The channel owner approved this sample as the exact style to make. Match its pixel detail (4.7), its pouring blood (4.6) and its thumbnail, title and description (17). Where the sample and the references differ, **follow the sample**.

**Two saved characters (23 December 2026).** Videos about anime techniques use the **White-Haired Fighter** (gets hit) and the **Pink-Haired Caster** (attacks). Both are drawn in code and must look the same in every video. Follow 2.6 and 17.6 when either one appears.

**How to read the numbers**
- **[M]** measured from the reference files (pixels, colours, tempo, loudness).
- **[S]** a choice made in the sample. It works and has been rendered, but the references may do it differently.
- **[?]** an estimate. See the confidence notes at the end.
- "Native px" means low-resolution pixels before upscaling. "Px" alone means the final 1080×1920.

**Contents:** 0 Visual DNA · 1 Format and pixel grid · 2 Characters · 3 Exterior world and props · 4 Anatomy · 5 Colour · 6 Lighting, scene by scene · 7 Camera · 8 Shot direction · 9 Transitions · 10 On-screen text · 11 Script · 12 Music · 13 Sound effects · 14 Adapting to any injury · 15 three.js pipeline · 16 Reference shot tables · 17 Title, thumbnail and description · 18 Final checklist · 19 Confidence notes

---

## 0. Visual DNA

If you remember only ten things:

1. **Two worlds.** Outside: a chunky, sunlit, cel-shaded close-up of one body part. Inside: a finer, self-lit cross-section floating in a near-black void.
2. **Small, locked pixels.** The references draw the outside at 135×240 (8-px blocks) and the inside at 270×480 (4-px blocks). The sample uses 270×480 for both, because the finer grid leaves room for skin, cloth and blood detail. The grid is locked to the screen: when the camera zooms, pixels do **not** grow.
3. **One body part, never a whole person.** A knee, a shin, a face in profile. Body language is a jolt, a wobble, a lift.
4. **Hard colour steps.** 4–5 flat tones per material, 1-pixel dark outline, 1-pixel light rim on top edges. No gradients, blur, bloom or soft shadows.
5. **The top 20–30 % of the inside view stays dark** and holds the text.
6. **One uncut healing shot.** After the injury replay, 15–18 s run in a single fast-forward cutaway.
7. **Tape-deck storytelling.** `◀◀ REWIND` → `▶ SLOW` → `▶▶ MINUTES / HOURS / DAY 1 …`. The HUD is the narrator.
8. **Two-line labels.** White name, amber job: `PLATELETS / PLUG THE HOLE`. A leader line draws from the text to the thing itself.
9. **Sound per action.** Every hit, cell, stitch and gulp has its own chip sound. Music goes silent for the rewind and returns at full strength when bleeding starts.
10. **It loops.** The last frame is the first frame.

What it is **not**: not smooth vector art, not voxel cubes, not a 3D game with a pixel filter over realistic lighting, not gore. Blood can pour, spurt and puddle, but it stays flat, glossy and stylised: five crimson tones, a dark rim and a pink glint, never realistic flesh.

---

## 1. Format and pixel grid

| Setting | Value |
|---|---|
| Delivery | 1080×1920, H.264, yuv420p, AAC. References are 60 or 30 fps; the sample uses 30 [S] |
| Length | 23–27 s [M: 24.0, 26.1, 26.7] |
| Exterior native size | References **135×240**, upscaled ×8 [M]. Sample **270×480**, upscaled ×4 [S]: use this one for new videos |
| Cross-section native size | **270×480**, upscaled ×4 [M] |
| Grid switch (references only) | Both ways, hidden inside the scanner wipe. In V2 and V3 the finer grid begins slightly earlier, during the crash zoom (~1.7–1.9 s) [M] |
| HUD and labels | Always drawn on the 270×480 grid, even over the exterior [M] |
| Upscale | Nearest-neighbour only. Never bilinear |
| Animation rate | Motion updates every frame. Do not step to 12 fps |

**Screen-locked grid.** Render the 3D scene into the small target every frame, *then* upscale. Never zoom an already-pixelated picture: that makes blocks grow, which the references do not do.

**Palette-exact colour.** This style depends on exact flat hex values, so turn colour conversion off and work in sRGB from start to finish. Two rules:

1. `THREE.ColorManagement.enabled = false` must run **before any module builds a `THREE.Color`**. ES imports run before the body of `main.js`, so put it at the top of the utility module that every other module imports first. If you put it in `main.js`, the palette comes out dark and oversaturated.
2. `renderer.outputColorSpace = THREE.LinearSRGBColorSpace`, and leave out `<tonemapping_fragment>` and `<colorspace_fragment>`.

`src/util.js` in full:

```js
import * as THREE from 'three';
// Must run before ANY module builds a THREE.Color, or every palette hex is silently converted to linear and renders dark and oversaturated.
THREE.ColorManagement.enabled=false;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const seg=(t,a,b)=>clamp((t-a)/(b-a));                       // 0..1 progress inside [a,b]
export const smooth=x=>x*x*(3-2*x);
export const easeIn=x=>x*x*x, easeOut=x=>1-(1-x)**3;
export const lerp=(a,b,k)=>a+(b-a)*k;
export const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
export const keys=(t,ks)=>{                                           // smooth keyframes [[t,v],...]
  if(t<=ks[0][0])return ks[0][1];
  for(let i=1;i<ks.length;i++)if(t<=ks[i][0])return lerp(ks[i-1][1],ks[i][1],smooth(seg(t,ks[i-1][0],ks[i][0])));
  return ks[ks.length-1][1];};
```

**Dither.** Only use checkerboard dither for soft edges that need to feel pixelated: tree edges, dust, bruise borders, brow shading. Drive it from `gl_FragCoord` so the checker stays 1 native pixel at any zoom.

---

## 2. Characters

### 2.1 Construction

The "character" is a **single body part in extreme close-up, side-on, filling 50–70 % of the frame**. The viewer reads it as a person because of clothing at the frame edge.

| | V1 knee | V2 shin | V3 face | Sample thigh/knee |
|---|---|---|---|---|
| Framing | Thigh enters top, shin exits left, kneecap lower right | Shin and calf vertical, shoe low | Bald left profile fills the right 60 % | Seated thigh and knee |
| Clothing clue | Dark teal shorts, white + gold hem | White sock with 2 green stripes, white/rust shoe, green shorts | None | Dark teal shorts, gold/white hem |
| Expression | None | None | Eye half closed; blinks at the end | None |

Rules:
- **Exits the frame on at least two sides.** Never show a floating limb.
- **Anonymous.** No name, no face unless the injury is on the face. A face is bald, simple and calm. The pain is in the timing, not the acting. Exception: the two saved characters (2.6), who show more of the body and keep their hair and faces, but are still never named.
- **Same outfit colours across videos:** dark teal or green cloth, white and gold trim. It is the channel's costume. The saved characters wear their own (2.6).
- **Silhouette first.** Big smooth curves; one or two anatomical bumps (kneecap, calf, brow, nose) and nothing else.

### 2.2 Surface

- **5 flat skin tones**, picked by light angle, with a slightly noisy border so bands look hand-placed.
- Long **vertical highlight streaks** along the limb.
- One **hard white specular** shape: a slanted parallelogram on the kneecap (V1), a patch on the forehead (V3).
- **1-native-pixel outline** in near-black red-brown, never pure black. V3 adds a thin white rim inside it.
- Cloth gets the same 5-step treatment with fold bands.

### 2.3 Body language

| Moment | Motion |
|---|---|
| Frame 0 | Already mid-event: knee airborne, foot swinging, mallet about to swing. Never a rest pose |
| Anticipation | 0–0.3 s hold at most (V3's mallet) |
| Impact | 1–2 frames of squash or push in the force direction, then 0.15–0.3 s of decaying shake |
| Injury bloom | Limb still; only the wound changes |
| Return | Slow idle: foot rocks (V2), one blink (V3), knee lifts out (V1) |

### 2.4 The inside cast

Cells are the supporting actors. They get the personality the body part does not.

| Actor | Look | Acts like |
|---|---|---|
| Red blood cell | Dark crimson disc 14–16 native px wide, pale-pink rim on top, bright pink core with a white glint. Neighbours melt into each other like droplets | A crowd: spills, bobs, settles |
| Platelet | Small amber star with spikes | Workers: rush in, stick, spread |
| Fibrin | Pale 1–2 px threads | Rope: zips across, pulls tight |
| Neutrophil | White, spiky, lobed dark nucleus | Guards: squeeze out of the vessel, chase |
| Bacterium | Green rod or blob, dark outline | Villains: twitch, get eaten |
| Macrophage | Big, amber, ruffled edge, dark nucleus, bright centre | Hungry giant: slow, engulfs, small ring when it eats |
| Fibroblast | Long spindle, teal or tan | Weaver: moves along leaving fibres |
| Osteoblast (bone) | Mint blob ~`#5fd0b0` | Mason: sits on the crack in a row |
| Skin cell | Pink rounded polygon, magenta nucleus | Wall: marches in from both sides until it meets |

Every cell needs three moves: **enter, do its job, leave.** If a cell only floats, cut it.

### 2.5 three.js implementation

- Limbs: `LatheGeometry` or merged tubes and spheres. Moderate polygon counts are fine because the grid hides facets.
- Outline: inverted hull (back faces pushed out along the normal), flat outline colour, thickness equal to one native pixel.
- Shading: one `ShaderMaterial`, no three.js lights. The light direction is a constant in the shader.

Cel shader from the sample:

```glsl
const NOISE=/*glsl*/`
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 H(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}`;
const FS=NOISE+/*glsl*/`varying vec3 vN,vW;uniform vec3 uTone[5];uniform vec3 uLight;uniform float uKind,uTime,uLegY,uSlit,uBlood,uDrip,uSeat,uSplat,uHalo,uScar,uDusk;uniform vec2 uW;
float gS;                                                              // -1..1 across the stream we are in
// depth inside the blood, in world units (>0 = wet). One pool at the wound + six streams that run down skin, cloth and wood alike.
float blood(vec2 d){float bl=uBlood*(6.2+7.*(vn(d*.33+7.)-.5)),m=bl-length(d*vec2(.8,1.));gS=d.x/max(bl,.1);
  for(int k=0;k<6;k++){float f=float(k),w=k==2?3.1:k==3?2.3:k==1?1.7:1.1,LM=k==2?66.:k==3?72.:k==1?61.:k==4?55.:k==0?37.:29.;
    float L=LM*clamp(uDrip*(1.45-.12*h2(vec2(f,3.)))-(k==2?0.:.12+.3*h2(vec2(f,8.))),0.,1.2),e=d.y+L;if(d.y>1.||e<0.)continue;
    float x=d.x-(f-2.3)*3.3*min(1.,.35-d.y*.055)-1.2*sin(d.y*.15+f*2.)-.6*sin(d.y*.43+f);
    float hw=w*(.72+.6*vn(vec2(f*7.,d.y*.13+uTime*1.9)));              // bulges travel down the stream
    hw=min(hw,.4+sqrt(e)*1.5);hw=max(hw,sqrt(max(0.,w*w*1.5-(e-w*1.2)*(e-w*1.2))));   // fat round tip
    if(hw-abs(x)>m){m=hw-abs(x);gS=x/hw;}}
  if(uKind==4.){vec2 s=(d-vec2(-1.,-53.5))/vec2(26.,4.5);float p=(uSeat-length(s))*5.;if(p>m){m=p;gS=s.x;}}
  return m;}
vec3 wet(float m,vec2 d,float l){float f=vn(vec2(d.x*.8,d.y*.17+uTime*2.8));                                     // streaks slide down
  if(m<.55)return H(0x560610);if(gS>-.62&&gS<-.2&&f>.42)return f>.7?H(0xffb3b0):H(0xe0485a);
  if(gS>.42||l<.3)return H(0x7d0e1a);return f>.62?H(0xc01c2e):H(0xa3121f);}
void main(){vec3 N=normalize(vN);float l=dot(N,normalize(uLight))*.5+.5;vec2 q=vW.xy-vec2(0.,uLegY),px=floor(q*2.);
  l+=(vn(q*vec2(.05,.13))-.5)*.16+(vn(q*.55)-.5)*.11;                  // large painted shapes + ragged, mottled borders
  int i=l<.2?0:l<.4?1:l<.62?2:l<.91?3:4;float s=0.;vec3 tint=vec3(1.);vec2 d=q-uW;bool chk=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.;
  if(uKind==1.){
    if(N.z<.42&&l<.22)i=1;                                             // bounce light just inside the shadow edge
    float r=h2(px);if(r>.988)s-=1.;else if(r<.007)s+=1.;                // pores
    vec2 hc=vec2(6.,8.),hi=floor(q/hc),hp=fract(q/hc)*hc-vec2(1.+3.*h2(hi),2.+3.*h2(hi+9.));   // fine hairs, one stroke per box
    if(h2(hi+4.)>.5&&hp.y>0.&&hp.y<2.6&&abs(hp.x-hp.y*.45)<.27)s-=1.;
    vec2 k=q-vec2(30.,14.);float a=atan(k.y,k.x),kr=length(k*vec2(1.,1.1));                    // knee cap: creases and dimples
    if(abs(kr-15.-1.5*sin(a*3.))<.45&&((a>.5&&a<1.9)||(a<-1.9&&a>-2.8)))s-=1.;
    if(abs(kr-18.6-sin(a*4.))<.4&&a>-1.7&&a<-.5&&vn(q*.6)>.35)s-=1.;if(abs(kr-9.)<.4&&a>-2.4&&a<-1.3)s-=1.;
    if(q.x<16.&&abs(q.y-8.-3.*sin(q.x*.06+1.)-q.x*.04)<.4&&vn(q*vec2(.2,.6))>.42)s-=1.;          // thigh muscle line
    if(q.y<0.&&abs(q.x-38.-1.5*sin(q.y*.09)+(q.y+40.)*.03)<.45&&q.y>-66.&&vn(q*vec2(.6,.15))>.3)s-=1.;  // shin bone edge
    float ve=q.y<-6.?q.x-24.-2.2*sin(q.y*.11)-.8*sin(q.y*.31):99.;if(abs(ve)<.6&&vn(q*vec2(.3,.1)+3.)>.45)tint=vec3(.86,.93,1.04);   // vein
    if(length(q-vec2(-2.,16.))<.8||length(q-vec2(37.,-31.))<.7)tint=vec3(.55,.42,.4);           // moles
  }else if(uKind==2.){float f=vn(vec2(q.x*.045+q.y*.03,q.y*.16-q.x*.06)*1.6);if(f>.64&&f<.7)s+=1.;else if(f>.3&&f<.37)s-=1.;  // folds
    if(mod(px.x+px.y*2.,4.)<1.)s-=vn(q*.2)>.5?1.:0.;if(q.x>-52.5&&q.x<-51.9&&mod(px.y,4.)<2.5)s+=2.;                      // weave, seam
    
  }else if(uKind==3.){if(mod(px.y,5.)<1.)s-=1.;if(fract((q.x+q.y*.05)*.35)<.12)s-=1.;}
  else if(uKind==4.){float gr=vn(vec2(q.x*.035,q.y*.9))+.3*vn(vec2(q.x*.12,q.y*1.8));if(abs(fract(gr*4.)-.5)<.1)s-=1.;if(h2(floor(q*vec2(.25,1.)))>.96)s+=1.;}
  else if(uKind==5.){if(mod(px.x,4.)<1.)s-=1.;if(abs(q.y+79.)<1.4||abs(q.y+74.)<1.4)tint=vec3(.2,.52,.5);}
  i=clamp(i+int(s),0,4);vec3 c=uTone[i]*tint;if(uKind==2.&&abs(q.y-22.)<2.6)c=abs(q.y-22.)>1.8?H(0x0a2625):i<2?H(0xcf7a00):H(0xe89a28);
  if(uKind==1.){
    if(l>1.0&&N.z>.45)c=H(0xfff5e6);
    float r=length(d*vec2(.8,1.));if(r<uHalo*13.&&(r<uHalo*9.||chk))c=mix(c,H(0xc03040),.45);
    if(uScar>.01){float sx=abs(d.x+d.y*.25);if(sx<1.1&&abs(d.y)<6.5)c=mix(c,sx<.5?H(0xfff2ea):H(0xf3c4b4),uScar);else if(sx<1.7&&abs(d.y)<7.)c=mix(c,H(0xc97a62),uScar);}
  }
  if(uBlood>.01){float m=blood(d);if(m>0.)c=wet(m,d,l);
    else if(uSplat>.01){vec2 g=floor(d/2.6);float r=h2(g+31.);vec2 o=(fract(d/2.6)-.5)*2.6;if(r>.9&&length(g*2.6)<uSplat*(16.+30.*h2(g+5.))&&length(o)<.4+.9*h2(g+2.))c=o.x<-.2&&o.y>.2?H(0xe0485a):H(0x8f1220);}}
  if(uKind==1.&&uSlit>.01&&abs(d.y)<7.){float sx=abs(d.x+d.y*.25),w=2.1*sqrt(max(0.,1.-d.y*d.y/49.));if(sx<w*.62)c=H(0x230206);else if(sx<w+.3)c=d.x<0.?H(0xf0808a):H(0xc8384a);}
  c=mix(c,c*vec3(.55,.6,.85),uDusk);gl_FragColor=vec4(c,1.);}`;
```

How to read it:

- `l` is a half-Lambert value plus two noises. It picks one of five palette steps at .2 / .4 / .62 / .91. Keep the top tone rare (above .91), or the skin looks plastic.
- **Surface detail never adds colours.** It moves the step by one or two (`s-=1.`, `s+=1.`), so pores, hairs, creases, folds and wood grain all stay inside the material's five tones.
- `uKind` chooses the material: 1 skin, 2 shorts, 3 hem, 4 wood, 5 sock.
- `blood()` and `wet()` run last and on every material, so one stream crosses skin, cloth and stool without a seam. See 4.6.

### 2.6 Saved characters: the Fighter and the Caster

Use these two for videos about **anime techniques** ("How Cleave Works"). For everyday injuries, keep the anonymous body part from 2.1. Approved by the channel owner on 23 December 2026: **reuse the code, do not redraw or redesign them.**

> The Caster has a second, more detailed model for shots where **he takes the hit** (three faces, one hand that grips the wound). The owner asked for it for the Piercing Blood film. See 2.8.

| | White-Haired Fighter | Pink-Haired Caster |
|---|---|---|
| Role | Takes the hit. The camera dives into **his** body, and he heals | Attacks from a distance. Never touches the target |
| Model sheet | `refs/characters_8bit/fighter.png` | `refs/characters_8bit/caster.png` |
| Code | `cleave_8bit/src/head.js` (head) and `cleave_8bit/src/exterior.js` (body) | `cleave_8bit/src/caster.js` |
| View | Side-on, facing right, fills the left of the frame | Whole body, head turned left toward the Fighter, stands deeper in the room on the right |
| Hair | White spikes swept up and back, purple shadows and outline, four short locks on the forehead | Dusty-pink spikes thrown up and back, dark wine outline |
| Face | Bright blue eye, straight nose, calm closed mouth | Small red eyes inside a dark band, two lines on the cheek, one on the chin, calm mouth |
| Body | Broad and muscular, tight black T-shirt with folds | Bare chest, eight abs, dark marks on chest and shoulders, black bands at shoulder, elbow and wrist |
| Clothes | Black sash with a knot and two loose ends, baggy white trousers with blue-violet folds, black shoes | Baggy white trousers gathered at the calf, white waistband, barefoot |
| Pose | Deep lunge, near arm bent, fist at the hip | Upright. The arm on the left of the screen hangs, or points two fingers at the target |

**Colours**, dark to light. The code holds the same values.

| Fighter | Hex |
|---|---|
| Hair (outline `#3a2c62`) | `#5c4c8a #7a6aa8 #a8a4b8 #dcdae6 #f8f8fc #ffffff` |
| Skin, body | `#a5574a #d08468 #e6a183 #f5c09f #fdd9bd` |
| Skin, face | `#9a5344 #cc8268 #e6a183 #f5c09f #fdd9bd #fff0de` |
| Eye | `#0b4f86 #22b4dc #4fe0f0 #8ff6ff` |
| T-shirt | `#08080a #19191c #303032 #474747 #62625f` |
| Sash | `#050507 #0e0e12 #1a1a20 #2a2a32 #4c4c58` |
| Trousers | `#5a5a88 #8a8fb8 #c3c7e0 #f1f2fa #ffffff` |
| Shoes | `#08070d #14121b #23202c #3b3746 #77728a` |

| Caster | Hex |
|---|---|
| Hair | `#3a1019 #5e1f2c #9c3f48 #c96f72 #e39a96` |
| Skin | `#4a2018 #7c3f28 #b0664a #d58a68 #ecc79a #ecdcb4 #fbf1d2` |
| Trousers | `#4a4c6c #666a86 #a8a8ac #d8d2dc #f4eef4 #ffffff` |
| Eyes | `#e8202c`, `#f4e8e4` |
| Band across the eyes | `#241a20 #4a3c42` |
| Arm bands, outline | `#161016`, `#0c0808` |

**Using the Fighter**
- `headArt()` returns his head as a 120×150 px picture. The body is real 3D tubes in `makeExterior()`, coloured by the shader through `TONES`.
- Keep the base zoom at `Z0 = .88` and the light at the upper right. At another base zoom the head pixels no longer match the screen grid.
- `info.onHead(u, v)` turns a pixel of the head picture into a screen cell. Use it to change his face for a picture.
- The wound, cut cloth and blood belong to the Cleave story. For a new technique, change those and leave his body, head and colours alone.

**Using the Caster**

```js
drawCaster(g, up, flick, breath, Q, pose)
```

| Argument | Meaning |
|---|---|
| `g` | 2D context of a canvas `CW` × `CH` (162×212), or that size times `Q`, rounded up |
| `up` | 0 = arm hangs, 1 = arm thrown toward the target |
| `flick` | 0 = two fingers raised, 1 = swept down, pointing |
| `breath` | Small idle movement of the chest. The film uses −0.6 to 0.6 |
| `Q` | Draws him larger with the **same pixel size**. Never scale the finished picture; that makes bigger pixels |
| `pose` | Optional `[elbow, wrist]`, to place the arm by hand |

- In the film his body centre is at column 228 and his feet are on row 404. He sits behind the Fighter's front knee.
- His arm timing is in `armUp` and `flick` in `exterior.js`. The two fingers sweep down in the last two frames before the cut (0.23–0.30 s) and arrive as it lands.

**His slashes** (`cleave_8bit/src/slashes.js`): solid black, needle-pointed, with one thin pale edge (`#0a0808`, `#c9ccd4`, `#f2f4f8`). They reach full length in one frame, hold for about 3–5 frames, then thin to nothing in 3. No glow, colour or lightning. `blade()` draws one; `VOLLEY` is the full set of 14, `FIRST` the three already in the air on frame 0.

**Rules for both**
- **In the film their faces stay calm.** Pain, glare and grin are for the thumbnail only (17.6).
- They look like characters from an existing series. **Never** write a character or series name in the video, title, thumbnail, description or hashtags, and never use its logo, original artwork, music or voices.
- The fantasy stops at the skin: the anatomy inside is as accurate as in every other video.
- Once one of them is in a video, he keeps the same clothes, hair and colours from the first frame to the last.

**Changing or checking them.** `cleave_8bit/` is the master copy of both characters, so leave it as it is and work in a copy. The model sheets are drawn by the film's own code. If the owner asks for a change, make it in `cleave_8bit/`, then rebuild the sheets from inside that folder (it needs `render/cover.jpg`):

```powershell
python characters.py
```

### 2.7 Adapting Monster (the owner's own drawing)

The channel owner's own pixel drawing. They redrew it on 23 December 2026, and **the second drawing is the one to use**. **Show it exactly as drawn. Do not redraw it, turn it into a code-drawn model, or make new poses or parts of it.**

| | |
|---|---|
| Sprite | `cleave_8bit/cast/adapting_monster/art/adapting_monster_v2.png`, 91×110 px, transparent background |
| Untouched original | `cleave_8bit/cast/adapting_monster/art/adapting_monster_v2_original.png` |
| Preview | `refs/characters_8bit/adapting_monster_v2.png` |
| Size | 2 screen cells per drawn pixel (182×220 cells) in the film, 3 in the thumbnail. At rest this must be a whole number |
| Code | `cleave_8bit/cast/adapting_monster/`, the full kit of "How Adapting to Cleave Works". Copy this folder to a new one for the next video with him |
| Finished video | `videos/adapting-to-cleave/` |
| First drawing | `cleave_8bit/art/adapting_monster.png`, 73×92 px. Kept for reference, no longer used |

**How a still drawing acts in a film** (all in `cleave_8bit/cast/adapting_monster/src/exterior.js`):

- `pose(t)` moves the picture as a paper cut-out. The rows above the belt shift by one cell to breathe, and by up to about five to stagger. The whole picture slides and leans when hit. Feet stay on the ground.
- `paint(t)` draws on a second, see-through layer in the same pixel size: the cut, running blood, bone plates and the final scratch. It only paints where the drawing has pixels, so the drawing itself is never changed.
- The shadow and blood pool are drawn on the ground under his feet. Glints on the wheel's gold balls mark the moment he has adapted.
- Plates need at least 80% of their area on the body, or they float beside him. Keep label lines off his face.
- Colours of the cutaway match him: grey-ivory horn, slate-purple skin, gold glow once adapted (`src/anatomy.js`).

**Importing another drawing.** `sprite_import.py` finds the size of the drawn pixels, removes the background and reads one colour per drawn pixel. The numbers after the name are points inside holes that should also be see-through:

```powershell
python sprite_import.py art/adapting_monster_v2_original.png adapting_monster_v2 60,8 67,8 56,10 74,10 53,15 72,16 63,17 67,17 75,22 55,22 51,56
```

- Call him "Adapting Monster" and nothing else. He closely resembles a character from an existing series, so posting him carries some copyright risk. That decision is the owner's.

---

### 2.8 Blood Shooter, and the Caster as target

Based on a head-and-shoulders pixel drawing by the channel owner. On 23 December 2026 the owner asked for **both characters in this film to be remodelled**, so the film now uses code-built models, not the drawing. Keep what identifies him: dark spiky hair, one long black mark across the nose, purple cowl, blood-covered joined hands. Call him "Blood Shooter" and nothing else.

| | |
|---|---|
| Shooter code | `src/shooter_side.js`: `drawShooter(ctx,{fire,glow,blink,lift,wind})`, whole body facing right, 270×480, fingertips `TIP` at (128, 252), soles at y 456 |
| Target code | `src/caster_side.js`: `drawCaster(ctx,{hit,face,breath})`, whole body facing left, 290×480, wound `HOLE` at (206, 252); the film draws him 8 cells further left. `face` is `calm`, `shock` or `pain`; `hit` 0 to 1 brings the hand up to the wound |
| Shared drawing tools | `src/paint.js`: rounded parts, limbs and hair spikes, each shaded in flat tones with an ink edge |
| Model sheets | `refs/characters_8bit/blood_shooter_side.png` and `caster_side.png` (current); `blood_shooter_v2.png` and `caster_v2.png` are the front views. Redraw them with `python models.py s` or `c` |
| Owner's drawing | `cleave_8bit/cast/blood_shooter/art/blood_shooter_original.png`, kept untouched |
| Code | `cleave_8bit/cast/blood_shooter/`, the full kit of "How Piercing Blood Works". Paths in this section are inside it. Copy this folder for the next video with him |
| Finished video | `videos/piercing-blood/`. The first two versions (a stacked panel layout and older models) are in its `older/` folder |

- **One shared room, face to face.** Shooter on the left, target on the right, both whole-body on the same floor. The shooter's arms are straight out, palms together, fingertips aimed at the target, and the jet crosses the gap level at chest height (`src/exterior.js`). The owner found the earlier two-panel layout hard to read, so do not split attacker and target into panels.
- **Keep the gap clear.** At least 60 cells between fingertips and chest, nothing behind the jet, and the paper screens washed pale (`room` in `src/exterior.js`) so figures and blood stand out. The needle is visible in flight for about 0.6 s, with horizontal speed lines; blood leaves through the target's back, away from the shooter.
- The loose blood drops from his drawing hang around him. They gather in his hands before each shot.
- **The target must react.** Calm until the jet lands, shock for a third of a second, then clenched teeth with one hand under the wound. After the healing he stands calm again, so the loop closes.
- The jet enters the Caster's right chest, away from his face.
- **Chest anatomy to reuse** (`src/anatomy.js`): two cut ribs with a vein, artery and nerve, both lung linings, trapped air (`uSink`), wrong-type blood cells, antibodies and complement rings. Labels sit on a dark plate because the camera zooms until tissue fills the frame.
- **Say "tag" for antibodies, not "clump".** Clumping happens in a lab dish. Inside a living body the proven effect is that the cells burst.
- Thumbnail: `cover.up` in `timeline.json` slides the picture up so both faces and the title survive the 3:4 crop.

---

## 3. Exterior world and props

**One location, 3–4 depth layers, 1–2 objects.** The setting says how the accident happened and nothing more.

| Ref | Setting | Layers, back to front |
|---|---|---|
| V1 | Park road at midday | Sky in 3–4 flat teal bands · dithered round trees · hedge and lawn · pale kerb · dark streaky asphalt |
| V2 | Concrete stairwell | Teal-green handrail · concrete wall with camouflage-like patches · diagonal light shafts · steps |
| V3 | Dark studio | Charcoal with a faint teal square grid (128 px at 720p). Nothing else |
| Sample | Kitchen | Drawn as one pixel canvas in `props.js`: tiled wall, window with curtains, shelf of jars, marble counter, cabinets and slate floor · wooden stool with grain · leg with shorts, ribbed sock and sneaker · falling knife with a stained blade |

Rules:
- Backgrounds use **3–4 flat tones, low contrast, no outline.** The body part has the outline.
- Texture is **noise in the direction of motion**: long horizontal streaks on asphalt, patches on concrete.
- A **dark contact shadow blob** grounds the limb. One flat colour, no blur.
- The injuring object is **big, simple and readable in two frames.** It uses its own 5-tone ramp and always enters from a frame edge.

### Impact kit (all exterior hits)

| Element | Spec | Lifetime |
|---|---|---|
| Impact bars | Cream wedges `#fff5e6` radiating from the contact point, 5–8 pieces, uneven lengths | 2–4 frames |
| Ring or arc | Thin white arc expanding; dotted rings in V3 | 0.2–0.3 s |
| Speed lines | White horizontal 1-px lines at the edges, in the direction of travel | While moving |
| Debris | Chunky cream dust with dark specks (V1), wood chips, droplets | 0.5–0.8 s, dithers out |
| Shake | 2–3 native px, decaying | 0.16–0.3 s |

Keep the hit bright but **local**. Do not flash the whole frame white.

---

## 4. Anatomy: the cross-section

This is the signature of the format. It is a cutaway of the exact body region, built as one tall layered painting that stays on screen for about 17 seconds.

### 4.1 Layout (fraction of frame height, top = 0) [M, from V1]

| Zone | Range | What it is |
|---|---|---|
| Void | 0–0.33 | `#051212` at the top, `#0d1719` below. HUD at ~0.08, label rows at ~0.13–0.21 |
| Surface line | ~0.34 | Skin surface; the injuring object comes down to here |
| Stratum corneum | 0.34–0.35 | Thin tan flakes, stepped |
| Epidermis | 0.35–0.46 | Rounded polygon cells: dark outline, lighter rim, magenta nucleus with pink glint |
| Basal layer | ~0.47 | One row of denser magenta cells following a wavy border |
| Upper dermis | 0.48–0.60 | Flat pink, thin swirl outlines, dark-red capillary loops shaped like hairpins, joined by a thin horizontal vessel at ~0.60 |
| Sweat ducts | 0.35–0.82 | Two tan segmented tubes ending in a coiled gland at ~0.82 |
| Main vessel | 0.72–0.80 | Thick, wavy, red. Light-pink wall highlight, dark lumen packed with red cells, a few white cells and platelets |
| Deep band | 0.85–0.88 | Darker pink |
| Fat | 0.885–1.0 | Yellow faceted polygons with pink septa |

The sample uses the same stack on a 270×480 grid: surface y=168, main vessel y=352, stab depth y=226 [S].

### 4.2 Swap the stack per body region

| Region | Stack below the skin |
|---|---|
| Knee, arm, thigh (V1, sample) | Dermis → vessel → fat |
| Shin (V2) | Thinner dermis → thin yellow line → red vessel (~0.55–0.61) → pink periosteum → white cortical bone 0.62–0.74 with oval pores → spongy bone 0.745–1.0: grey-white struts, dark-red marrow holes |
| Eye socket (V3) | Very thin skin → loose tissue → muscle `#c96653` → orbital bone knob → eyeball at the bottom right, fat cobbles |
| Finger, nail | Nail plate → nail bed → dermis → bone very close |
| Scalp | Skin → dense vessels → thin fibrous sheet → skull |
| Abdomen | Skin → thick fat → muscle bands |

**Rule: draw what is really there, in the right order and in rough proportion, then simplify.** The anatomy is the reason people watch.

### 4.3 Drawing rules

- **Dark 1-px outline on every shape**, made by darkening the shape's own colour to ~55 %, not black.
- **Light 1-px rim on top edges only.** This single trick makes flat shapes look lit.
- Cells are **rounded polygons** (Voronoi with softened corners), not circles or hexagons.
- Every material uses 3–4 tones: base, shade, highlight, outline.
- Nothing is perfectly straight. Every boundary has a slow wave plus 1–2 px of stepped noise.
- Everything breathes: 1 px vessel wobble, cells sliding in the lumen, gentle bob. A frozen cutaway looks dead.

Neighbour-sampling pass that adds the outline and rim to the whole cutaway:

```glsl
void main(){
  vec2 sp=vec2(vUv.x*270.,(1.-vUv.y)*480.);
  vec2 p=uCam+(sp-vec2(135,240))/uZoom;float px=1./uZoom;
  vec4 a=tissue(p);vec3 c=a.rgb;
  vec4 u=tissue(p-vec2(0,px)),l=tissue(p-vec2(px,0)),r=tissue(p+vec2(px,0));
  bool e=u.a!=a.a||l.a!=a.a||r.a!=a.a;
  if(a.a>0.&&e){
    if(u.a==0.&&a.a>1.&&a.a!=13.)c=min(c*1.25+.08,1.);                        // light rim where tissue meets the void
    else if(a.a==1.)c=H(0x24333c);
    else if(a.a!=13.&&a.a!=15.&&(a.a!=3.||u.a!=2.))c*=.55;}                                 // one-cell dark outline between materials
  gl_FragColor=vec4(c,1.);
}`;
```

### 4.4 Wound maths

The wound is a **shape function with an amount from 0 to 1**, so one shader can open, bleed, clot and close it. Three rules learned from building the sample:

1. **Push tissue aside; never erase it.** Move the sample point toward the cut before looking up the layers. Cells then bend around the blade and return when it closes:

```glsl
float blade(float y){float u=uTip-y;return u<=0.?0.:min(30.,u*.115+sqrt(u)*.25);}
float gap(float y){float d=(y-SURF)/DEPTH;float g=d>1.?0.:uGap*pow(1.-max(d,0.),.55);
  if(d<.28)g*=1.-uEpi;
  g=max(g,y>SURF-30.?blade(y):0.);return g>.4?g+(vn(vec2(y*.22,3.))-.5)*2.2:g;}
float vesselY(float x){return 352.+5.*sin(x*.03+1.)+2.*sin(x*.09);}

// returns colour, a = material id
vec4 tissue(vec2 p){
  float dx=p.x-X0,ad=abs(dx),s=dx<0.?-1.:1.;
  float hw=gap(p.y);
  float bell=exp(-dx*dx/2600.),dep=clamp(1.-(p.y-SURF)/260.,0.,1.);
  vec2 q=p;q.x-=s*min(ad,hw)*exp(-max(ad-hw,0.)/55.);          // tissue is pushed aside, never erased
```

2. **Gate every consequence on the cut actually existing** (`uCutOpen > .01`). Otherwise a severed vessel shows before the blade arrives.
3. **Irregular edges.** Add noise to pool and clot radius, or they look like perfect stars and circles.

| Wound type | Shape |
|---|---|
| Scrape (V1) | Shallow crater, x 0.18–0.82, floor at ~0.50 of the frame. Rough floor, grit left behind |
| Bruise (V2, V3) | Skin intact. Vessels tear below; tissue swells into a dome with a stepped edge and the cells fan out with it |
| Stab (sample) | Narrow deep V, clean sides, depth past the dermis, nicked vessel at the tip |
| Burn | Wide and shallow, flat edge, layers pale or charred from the top down |
| Fracture | Dark zigzag line across white bone with small white star sparks |

### 4.5 Healing order

One stage hands over to the next, with ~0.3 s of overlap:

**bleed → platelets → fibrin net → clot or scab → neutrophils vs germs → macrophage clean-up → new vessels → fibroblasts and collagen → new skin from both sides → scab off → scar**

Bruises skip germs and scab. They run instead: **pool → swell → dark clot → macrophages → green and yellow pigment → drain away.** Fractures add **bone cells rebuilding the crack**.

### 4.6 Blood kit [S]

The references mostly show blood as beads and cells. The sample goes further: it **pours**. Blood has four forms. A serious wound uses all of them; a scrape needs only the first and a little of the second.

| Form | Where | How it is made |
|---|---|---|
| **Streams** | Outside, on the limb | `blood()` in the cel shader: a pool at the wound plus six streams of different width, length and start time. Bulges travel down, the tip is fat and round, the path wobbles |
| **Jet and drops** | Outside, in the air | `flyingBlood()`: 46 drops on impact, 26 flung up by the blade, then a 440-drop jet. Each is a closed-form throw, so any frame can be drawn alone |
| **Pour and puddle** | Outside, below the limb | A pool on the seat, drips from five edges, one falling rope, and a floor puddle that grows with a ragged edge, a lit rim and moving rings |
| **Flood** | Cutaway | `pool()` + `liquid()`: fills the channel, domes over the skin on each heartbeat, then runs both ways with a fat front. Drops and red cells ride on top |

**Five rules**

1. **It pulses.** Jet strength, dome height and rope width all follow one beat of the music (2.4 Hz at 144 BPM). Without the pulse it reads as a tap, not a wound.
2. **Three passes for anything made of drops:** all dark rims (radius + 1), then all bodies, then the glints. Neighbours merge into one liquid. Drop by drop, it looks like beads.
3. **Cause first.** A burst on impact, little while the blade is in, the full jet when the blade leaves (`B.pull`), and the falling rope ~0.6 s later, when the first stream reaches the edge.
4. **It must stop for a reason.** The flood weakens as platelets arrive and is gone when the scab sets. Fade `uPool` between those beats, never by a timer of its own.
5. **Palette only:** rim `#560610`, dark `#7d0e1a`, body `#a3121f`, mid `#c01c2e`, light `#e0485a`, glint `#ffb3b0`. No transparency.

Outside, the pulsing jet and the three drawing passes:

```js
    for(let i=0;i<440;i++){const e=B.pull+.1+i*.005,a=t-e;if(a<=0)break;const p=beat(e)*(1-.25*seg(e,B.pull,B.wipeIn)),side=i%8==3?-1:1,sp=.72+.5*rnd(i);          // the pulsing jet
      const vx=side*(14+66*p)*sp,vy=(16+104*p)*(.7+.5*rnd(i+70)),x=W.x+1+vx*a,y=W.y+vy*a-.5*G*a*a,r=(.55+1.15*p)*(.55+.75*rnd(i+4)**2)*(side<0?.7:1)*(1+.5*Math.exp(-a*9));
      if(y>FLOOR-3*rnd(i+2))fly(x,y,r,vx,vy-G*a);
      else{const g=a-(vy+Math.sqrt(vy*vy+2*G*(W.y-FLOOR)))/G;if(g>0&&g<.2&&i%2)put(x+(i%4>1?9:-9)*g*4,FLOOR+42*g-210*g*g,.5);}}
    // three passes so neighbours merge into one liquid: dark rim, body, highlight
    const blob=(x,y,r,k)=>{const n=Math.max(0,Math.round(r));for(let q=-n;q<=n;q++){const w=Math.round(Math.sqrt(Math.max(0,r*r-q*q)));P(x-w,y+q,2*w+1,1,k);}};
    for(const [x,y,r] of drops)blob(x,y,r+1,'#560610');for(const [x,y,r] of drops)blob(x,y,r,'#a3121f');
    for(const [x,y,r] of drops)if(r>=1.6){const h=Math.max(1,Math.round(r*.4));P(x-r*.45,y-r*.5,h,h,r>2.6?'#ffb3b0':'#e0485a');}
```

Cutaway, the liquid and its timing:

```glsl
// height of the liquid blood standing on the skin: a pulsing dome over the wound + a sheet running both ways with a fat front
float pool(float x){float ad=abs(x-X0),lead=sqrt(clamp((uReach-ad)/14.,0.,1.));
  return uPool*((30.+9.*uPulse)*exp(-ad*ad/1000.)+lead*(12.+2.5*sin(ad*.13-uT*9.)*uFlow+1.5*sin(x*.31))+4.*exp(-pow(ad-uReach+14.,2.)/70.)*step(18.,uReach));}
// liquid blood: v runs along the flow, w across it, rim = distance to the liquid's own edge
vec3 liquid(float v,float w,float rim){
  float n=vn(vec2(v*.055,w*.3))+.35*vn(vec2(v*.13+7.,w*.7));
  vec3 c=n>.92?H(0xe0485a):n>.74?H(0xc01c2e):n>.42?H(0xa3121f):H(0x7d0e1a);
  if(rim<1.2)c=H(0x560610);else if(rim>2.2&&rim<4.&&vn(vec2(v*.09,3.))>.42)c=vn(vec2(v*.2,9.))>.66?H(0xffb3b0):H(0xe0485a);
  return c;}
```

```js
    // liquid blood: floods the channel, domes over the skin on every heartbeat, runs both ways, stops when the plug sets
    const flow=seg(t,B.bleed,B.bleed+.15)*(1-smooth(seg(t,B.platelets+.3,B.fibrin+.6))),beat=Math.pow(.5+.5*Math.cos((t-B.bleed)*2.4*Math.PI*2),3);
    u('uFlow').value=flow;u('uPulse').value=beat*flow;u('uFill').value=easeOut(seg(t,B.bleed-.12,B.bleed+.3));
    u('uPool').value=smooth(seg(t,B.bleed+.15,B.bleed+.7))*(1-smooth(seg(t,B.fibrin,B.scab-.1)));u('uReach').value=175*Math.pow(seg(t,B.bleed+.25,B.bleed+1.7),.8);S.flow=flow;
```

**How much blood for which injury**

| Injury | Streams `uBlood`, `uDrip` | Jet | Rope and puddle | Cutaway `uPool` |
|---|---|---|---|---|
| Bruise, sprain, closed fracture | 0 | none | none | 0; blood leaks **inside** the tissue |
| Scrape | .4, .2 | none, a few beads | none | .3, no pulse |
| Cut finger | .7, .6 | none, steady drips | drips and small drops | .6 |
| Deep cut or stab (sample) | 1, 1 | full | full | 1 |

These values are starting points; only the last row has been rendered.

### 4.7 Detail checklist [S]

Detail is what separates a finished reel from a test. Aim for **something to find in every 40×40 native-pixel square**, except the dark band behind the text.

| Layer | Must contain |
|---|---|
| Stratum corneum | Flaky plates with a few lifted edges |
| Epidermis | Three cell shapes: flat granular on top, round prickle cells, tall basal cells. Nuclei, an occasional pigment cell, a dark basement membrane below |
| Dermis | Woven collagen bundles, finer and paler near the ridges; thin elastic fibres; resting fibroblast nuclei |
| Landmarks in the dermis | Hair and follicle, oil gland, sweat duct and coil, capillary loops with moving cells, a touch sensor and a layered pressure sensor, a nerve |
| Vessel | Three wall layers: fibrous coat, muscle coat with nuclei, scalloped lining. Cells sliding inside |
| Fat | Faceted lobules with an edge nucleus, thin capillaries in the seams, striped fascia above |
| Wound edge | A torn, wet lip; layers bend toward the cut |
| Skin outside | Pores, fine hairs, creases at the joint, muscle and bone lines, one faint vein, one or two moles |
| Clothes and props | Folds, weave, a seam, a contrasting hem; ribs and stripes on the sock; grain in wood; a stain on the object |

Three limits keep it readable: detail inside a material differs by **one tone step** only; it uses 1-px marks, never new outlines; and it stays still unless it has a job. Only blood, cells and the active repair should move.

---

## 5. Colour

Near-black surroundings, saturated reds and pinks, and small accents of amber, mint and white.

### 5.1 Shared UI colours

| Use | Hex |
|---|---|
| Name text, leader, HUD words | `#ffffff` |
| Job line, HUD numbers | `#f0c850` |
| Text outline on bright backgrounds | `#0a0808` |
| Scanner lines | Core `#f2fff7`, edge `#8cf2d1`, dithered glow `#73e6bf` |
| Reticle | `#d8fff0` with a `#0a2a22` one-cell shadow |
| Void | `#051212` top, `#0d1719` lower |

### 5.2 Exterior palettes [M, approximate]

| Material | Tones, light → dark |
|---|---|
| V1 skin | `#fff5e6` specular, `#f2b48f`, `#e19575`, `#d07b5c`, `#b55d3b` |
| V2 skin (dim) | `#f1be9e`, `#e7a481`, `#a85240`, `#75392a`, outline `#25120f` |
| V3 skin | `#fee1c6`, `#febe94`, `#f69d6f` base, `#f18f67`, `#cd6c34` |
| V1 sky and trees | `#82ccb6` · `#75a688`, `#5f9f62`, `#438357` |
| V1 shorts and hem | `#26403c`, `#0a2625` · cream, `#cf7a00` |
| V1 road and dust | `#37403e`, `#2c3836`, `#272d2b`, `#151816` · `#f7e3a0`, `#dccaae`, `#aca88f` |
| V2 stone | `#bdaa95`, `#9b8a76`, `#807362`, `#625345`, `#4e453a`, `#2e2924` |
| V2 sock | `#fdfbed`, `#f6f0e3` |
| V3 studio | `#1b1d1d`, `#191d21`, `#1a201f` |
| V3 mallet | `#c8701a`, `#a34a08`, `#7a2f05` |

Sample ramps, dark → light, ready to paste [S]:

| Ramp | Hexes |
|---|---|
| SKIN | `#a85240 #d07b5c #e19575 #f2b48f #fbcaa6` |
| CLOTH | `#0a2625 #12302e #1c3f3c #26524d #3a6e66` |
| HEM | `#7a4a08 #a86404 #cf7a00 #e89a28 #fdf2d8` |
| WOOD | `#3a2114 #5c3620 #7d4c2b #9c653b #c08a55` |

### 5.3 Anatomy palettes

| Material | Hexes |
|---|---|
| Stratum corneum | `#f6cfa0 #e0a878 #c98a5e #9a5a42` |
| Epidermis, upper → lower | granular `#eeb0a8 #e49c9c` → prickle `#f2a7ae #e6929e`, then `#e48098 #d56c88` → basal `#b84a78 #a83a6b`, pigment cell `#8a5230`, basement membrane `#5a1048` |
| Epidermis borders, nuclei | `#9c3d58 #5f1540` · `#8c2f55 #4a1040`, glint `#e884a0` |
| Dermis [M] | `#d47a80 #c86d79 #c6717b #b45a65` |
| Vessel [M] | wall `#f1b1a4 #d9977d`, body `#821321 #6d0e19 #600811`, lumen `#3e080c` |
| Flowing blood [S] | rim `#560610`, dark `#7d0e1a`, body `#a3121f`, mid `#c01c2e`, light `#e0485a`, glint `#ffb3b0` |
| Red cell | highlight `#be3b4d` [M], pink core, white glint |
| Fat | light `#f8e0a4`, body `#f0c878 #e5bd66 #d9a85a`, shade `#c6903e`, glint `#fffbe6`, nucleus `#8a4a58`, septa `#d9808a #b45a65`, capillary `#c4303f` |
| Sweat duct | `#f0c49a #daa077 #b8735a #8a4a38` |
| Fresh clot | `#7d1522 #5e0f1c #3f0616` |
| Scab | `#7a3420 #54200f #2a0a08` |
| Granulation (repair) tissue | `#e58a92 #d9727f #b84a5c` |
| Scar | `#fbe3d6 #eeb9b0 #d98f92` |
| Bone [M] | `#f9f2ec #eddecf #d7d0c7 #8a7d73 #6a5f55`, marrow `#410c14 #2b0004` |
| Bilirubin [M] | `#ecb678 #c09245 #9d6c45` plus olive patches |
| Lymph [M] | `#acb8a4 #6d7060` |
| Bruised tissue, V3 [M] | `#692e3c #491c23 #520525 #44011c` |

### 5.4 Colour tells the story

| Stage | Dominant wound colour |
|---|---|
| Fresh | Bright crimson |
| Clotting | Deep maroon |
| Day 1–3 bruise | Purple, near-black core `#2a0820` |
| Day 4–7 bruise | Green → olive → amber |
| Scab | Brown |
| Repair | Hot pink |
| Healed | Pale pink, matching the surroundings |

A viewer with the sound off and the text covered should still know which stage they are in.

---

## 6. Lighting, scene by scene

There are **no real light objects and no soft shadows**. Light is painted: hard tone bands, one specular shape, rim pixels. In code it is one direction vector in the exterior shader and a top-edge rule in the cutaway.

| Scene | Light | How to build it |
|---|---|---|
| **V1 exterior, park** | Bright midday sun from the upper right. Highlight on the upper right of the kneecap, dark side lower left, hard shadow blob on the road | Light vector ≈ (.55, .75, .6). Top tone rare. White parallelogram specular. Flat dark ellipse under the leg |
| **V1 return** | Same sun, then translucent diagonal shadow bands sweep across as days pass | Multiply by a moving diagonal step mask at ~80 % brightness |
| **V2 exterior, stairwell** | Warm and dim. Diagonal shafts across the wall. Shin front and calf edge fall into deep brown | Shift the ramp one tone darker. Shafts are 2 flat lighter bands on the wall, not volumetric light |
| **V3 exterior, studio** | Dark room, single key from front and top left. White specular on the forehead, white rim inside the outline | Background nearly black. The face is the only bright thing |
| **V3 x-ray** | Two mint lines open a window into the face; the inside is dithered and self-lit | Scanner mask over the exterior |
| **Impact** | Local cream burst only | Sprites at the contact point. No full-frame flash |
| **Crash zoom** | Exterior light unchanged; wound fills the frame | White radial ticks at the edges |
| **Scanner wipe** | Pale mint glow, 2–4 native px, on the two lines | Add mint by distance to the line. Hard falloff |
| **Rewind** | Washed out, desaturated, noisy | Section 9 |
| **Cutaway, injury** | Self-lit. No visible source. Dark void makes the tissue glow | Rim pixels on top edges. White pressure bar or sparks are the only extra light |
| **Cutaway, bleeding** | Red dominates; each cell has a pink core that reads as its own light | Bright core + white glint per cell |
| **Cutaway, clean-up** | Darkest and calmest stage. Amber cells are the brightest objects | Clot in deep maroon |
| **Cutaway, repair** | Overall value rises. Pink replaces maroon | Blend palette, not exposure |
| **Sample exterior, kitchen** | Warm indoor key from the upper right | Vector (.55, .75, .6), specular `#fff5e6` |

**Mood comes from the wound's colour, not from changing lights.** Never animate exposure, add bloom, or use a vignette.

---

## 7. Camera

### 7.1 Rig

- **Exterior:** `OrthographicCamera`, ±67.5 × ±120 units, so 1 unit = 1 native pixel [S]. The references have almost no perspective.
- **Cutaway:** a flat 2D camera (x, y, zoom) inside the shader. No tilt, no parallax.
- Round the exterior camera to whole native pixels when it is slow, or edges shimmer.

### 7.2 Move library

| Move | When | Start → end | Speed | Fixed |
|---|---|---|---|---|
| **Hook hold** | 0–1.5 s | Close-up, small drift only | ~0 | Framing |
| **Impact shake** | On the hit | 2–3 native px → 0 | 0.16–0.3 s decay | Zoom |
| **Crash zoom** | ~1.6–2.0 s | Close-up → wound fills the frame, ×8–10 | **Accelerating** (exponential), 0.35–0.45 s | Wound stays centred |
| **Rolling crash zoom** | V3 only, for faces | Same, plus ~90° counter-clockwise roll | 0.5 s | Wound centred |
| **Locked-off** | Slow injury replay | Zoom 1.0 | 0 | Everything. Only the object and tissue move |
| **Push-in** | Immune cells arrive | 1.0 → 1.3–1.45 | 2–3 s, ease in-out | Wound centre |
| **Hold** | Clean-up | 1.3–1.45 | 2–5 s | All |
| **Pull-back** | Repair to healed | 1.4 → ~1.0 (V3 to ~0.9) | 3–5 s, ease in-out | Surface returns to its first position |
| **Lateral drift** | Any long hold | ±10 native px; up to 38 in V3 | Very slow | Zoom |
| **Pull-out** | After the wipe back | Close on the healed wound → frame-0 framing | 0.7–0.8 s, ease-out | Ends exactly on frame 0 |

### 7.3 Measured behaviour inside the cutaway [M/?]

| Time | V1 | V2 | V3 |
|---|---|---|---|
| Injury replay | Very slow push, 1.00 → ~1.05 | Locked 3–8 s | Nearly locked 3–11 s |
| Middle | Larger push from ~7 s | Push 8–10 s to ×1.28, hold to 12 s | Strong push 11–13 s to ×1.44, hold to 16 s |
| End | Holds 18–20 s | Pull-back 12–15 s to ×1.07 | Pull-back 16–21 s to ×0.91 |

**The rule: locked while it hurts, push in for the cells, pull back when it is healed.**

Sample keyframes `[time, value]` [S]: zoom `[8.73,1] [12.23,1.3] [14.23,1.3] [17.83,1.04] [21.03,1.08]`; x `[3.73,0] [8.73,0] [12.23,4] [15.83,-3] [18.83,0]`; y `[8.73,0] [12.23,-6] [14.23,-6] [17.83,0] [20.83,-14]`. The code ties them to story beats, so they move when you retime `timeline.json`:

```js
  function camera(t){const z=keys(t,[[B.fibrin,1],[B.macro+.1,1.3],[B.sprout,1.3],[B.epi+.5,1.04],[B.wipeOut,1.08]]);U.uZoom.value=z;
    U.uCam.value.set(135+keys(t,[[B.slow,0],[B.fibrin,0],[B.macro+.1,4],[B.fibro+.4,-3],[B.shed,0]]),240+keys(t,[[B.fibrin,0],[B.macro+.1,-6],[B.sprout,-6],[B.epi+.5,0],[B.wipeOut-.2,-14]]));
    if(t>B.pierce&&t<B.bleed){const h=[B.pierce,B.pierce+.4,B.vesselCut].reduce((m,q)=>Math.max(m,t>=q?1-(t-q)/.16:0),0);U.uCam.value.y+=Math.round(3*Math.max(0,h));}}
```

Crash zoom: interpolate zoom **exponentially**, `z = z0 * (z1/z0)^e` with `e` easing in. Linear zoom looks slow, then sudden.

---

## 8. Shot direction

### 8.1 Core rules

1. **Start on the accident, not before it.** The hit lands by 0.1–0.5 s.
2. **No hard cuts.** Every change of place is a zoom or a scanner wipe.
3. **One new idea at a time.** One or two labels on screen, never three.
4. **The thing being named is moving** while its label is up.
5. **Action happens on the wound axis** (centre x ± 15 %). Labels alternate left and right around it.
6. **Force direction is constant.** If the mallet comes from the top left outside, it comes from the same side inside.
7. **Show it three times:** fast from outside, worst state inside, then slowly from the start. That is why the rewind exists.
8. **Give the eye one calm second** on the finished repair before leaving the inside.
9. **Land on frame 0.** Design the last shot first.

### 8.2 The nine-part template

All three references follow this to within a few tenths of a second.

| # | Time | Part | Picture | Text |
|---|---|---|---|---|
| 1 | 0–0.8 | **Hit** | Body-part close-up, object strikes, impact kit | None |
| 2 | 0.8–1.6 | **Bloom** | Injury develops in fast-forward on the still limb; corner-bracket reticle snaps on at ~1.2–1.5 | None, or a quick timer (V2 HOURS, V3 MIN) |
| 3 | 1.6–2.0 | **Dive** | Accelerating crash zoom, radial ticks | None |
| 4 | 2.0–2.5 | **Worst state** | Scanner wipe opens on the cutaway at its worst | None |
| 5 | 2.5–2.9 | **Rewind** | Tape effect, wound un-happens | `◀◀ REWIND` |
| 6 | 2.9–5.0 | **Slow replay** | Healthy tissue; object enters from the top; layers fail one by one | `▶ SLOW` + object, layer and damage labels |
| 7 | 5.0–~20 | **Healing** | One uncut shot, 7–10 stages | `▶▶ MINUTES → HOURS → DAY n → WEEK n` |
| 8 | ~20–21 | **Return** | Scanner wipe back, pull-out | `▶▶ WEEKS` or `MONTHS` |
| 9 | ~21–end | **Aftermath and loop** | Last mark fades; limb returns to the frame-0 pose | One result label |

**Holding the pour.** The times above come from the references. The sample stays outside about 0.8 s longer so the blood can run down the leg, leave the stool and reach the floor: wipe in at 2.83, rewind at 3.33, slow replay at 3.73, bleeding at 5.83, wipe out at 21.03 [S]. Do this for wounds that pour; keep the reference times for bruises and scrapes.

### 8.3 Pacing targets

| Item | Target |
|---|---|
| First hit | ≤ 0.5 s |
| First text | ~2.5 s (3.3 s when the pour is held) |
| Labels per video | 9–12 (the sample uses 14) |
| Label on screen | 0.7–1.7 s; up to 4 s for a background process |
| New visual event during healing | Every 0.8–1.2 s |
| HUD time change | Every 1–2 s |
| Longest stretch without a new event | 1.5 s |

### 8.4 Composition in 9:16

- Wound centre at x ≈ 0.5, y ≈ 0.40–0.50 of the frame.
- HUD at x 36–48 px, y 135–175 px. Labels between y ≈ 250 and 600 px.
- Keep the bottom ~18 % and right ~12 % free of text; the app's buttons cover them. Fat and bone texture fill that space. (These margins are a rule of thumb [S], not measured.)
- On the exterior, place the wound where the crash zoom will end so the camera does not have to pan.

### 8.5 Frame 0 is the poster

The Shorts feed opens on frame 0, so it has to sell the video by itself. The separate thumbnail with lettering is covered in section 17.

It must show the body part, the threat and motion, with no text. Test: at 100 px wide, can you still tell what is about to hurt?

---

## 9. Transitions

### 9.1 Scanner split-wipe (~2.0 s and ~20 s)

Two horizontal pale-mint lines start at the middle and travel apart; the new scene is revealed between them. 0.10–0.28 s. The return is the reverse: lines close to the centre (V1, V2) or sweep from bottom to top (V3). In the references **the pixel-size change is hidden here**; the sample has one grid, so nothing changes size.

Compositor fragment shader from the sample, containing the wipe, the glow and the rewind effect:

```glsl
const F={tE:{value:rtExt.texture},tA:{value:rtAna.texture},tF:{value:fx.t},tH:{value:hud.t},uWipe:{value:0},uGlow:{value:0},uVhs:{value:0},uT:{value:0}};
const post=new THREE.Scene(),pc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:F,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:/*glsl*/`varying vec2 vUv;uniform sampler2D tE,tA,tF,tH;uniform float uWipe,uGlow,uVhs,uT;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 g=floor(vUv*vec2(270.,480.));vec2 uv=(g+.5)/vec2(270.,480.);
  if(uVhs>0.){float row=floor(g.y/3.),f=floor(uT*30.);float band=step(.86,h2(vec2(floor(g.y/22.)-f*2.,f*.1)));uv.x=fract(uv.x+uVhs*((h2(vec2(row,f))-.5)*.02+band*(h2(vec2(row,f+3.))-.5)*.16));}
  vec4 fx=texture(tF,uv);vec3 e=mix(texture(tE,uv).rgb,fx.rgb,step(.5,fx.a)),a=texture(tA,uv).rgb;
  if(uVhs>0.){a.r=texture(tA,uv+vec2(2./270.,0.)).r;a.b=texture(tA,uv-vec2(2./270.,0.)).b;float l=dot(a,vec3(.3,.59,.11));a=mix(a,vec3(l)*vec3(.9,1.02,1.05),.5*uVhs);
    float f=floor(uT*30.);float band=step(.86,h2(vec2(floor(g.y/22.)-f*2.,f*.1)));a+=band*step(.55,h2(vec2(floor(g.x/5.),g.y)+f))*.45;a*=mod(g.y,2.)<1.?.78:1.06;}
  float d=abs(uv.y-.5)*2.;vec3 c=d<uWipe?a:e;
  float dist=abs(d-uWipe)*240.;if(uGlow>0.){if(dist<2.)c=vec3(.95,1.,.97);else if(dist<4.)c=vec3(.55,.95,.82);else if(dist<14.&&mod(g.x+g.y,2.)<1.)c=mix(c,vec3(.45,.9,.75),.55*(1.-dist/14.));}
  vec4 h=texture(tH,(g+.5)/vec2(270.,480.));c=mix(c,h.rgb,step(.5,h.a));gl_FragColor=vec4(c,1.);}`})));
```

### 9.2 Tape rewind (~2.5–2.9 s)

All of these at once, for 0.3–0.4 s:
- animation runs **backwards and accelerating** from worst state to healthy
- row jitter: each group of rows shifts sideways by a random 0–6 native px
- 2–3 noise bands rolling vertically
- scanlines on every other row
- saturation down to ~40 %
- `◀◀ REWIND` in the HUD slot (V3 shows the icon only)
- **music stops**

### 9.3 Reticle (~1.2–1.5 s)

Four pale-mint L-shaped corners around the wound. In V2: square ~185 px, arms ~44 px, stroke 8 px [M]. It snaps in from ~1.6× size with a small rotation and settles in 0.15–0.2 s, with a double beep. It tells the viewer "we are going in here".

### 9.4 Loop

Frame 0 and the final frame share pose, camera, background offsets and wound state. The object must be **re-entering**, not teleporting. In the sample the mean difference between the first and last frame is 0.84 out of 255, less than between two neighbouring frames (1.18). Music tails are wrapped around to the start of the file so the loop has no gap.

---

## 10. On-screen text

### 10.1 Font

- **5×7 pixel font on the 270×480 grid**, 1-cell strokes, capitals only, squared letterforms [M].
- Advance 6 cells, so 24 px at 1080 wide. Cap height ≈ 28 px.
- Draw it from a bitmap table into a canvas. **Never use a web font or `fillText`;** anti-aliasing breaks the look.

Glyph table and text function (each glyph is seven base-32 digits, one per row):

```js
// 5x7 pixel font; each character = 7 rows, each row one base-32 digit (5 bits)
const G={A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv'.replace(' ',''),F:'vgguggg',G:'ehgnhhe',H:'hhhvhhh',I:'e44444e',J:'11111he',
K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',
W:'hhhllrh',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'u11e11u',4:'hhhv111',5:'vggu11u',6:'egguhhe',7:'v124444',
8:'ehhehhe',9:'ehhf11e','-':'000v000','/':'112488g'};
const ADV=6;
export function text(c,s,x,y,col,out){
  const draw=(ox,oy,k)=>{c.fillStyle=k;for(let i=0;i<s.length;i++){const g=G[s[i]];if(!g)continue;
    for(let r=0;r<7;r++){const b=parseInt(g[r],32);for(let q=0;q<5;q++)if(b>>(4-q)&1)c.fillRect(x+i*ADV+q+ox,y+r+oy,1,1);}}};
  if(out)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])draw(a,b,out);
  draw(0,0,col);
}
export function line(c,x0,y0,x1,y1,k,col){                          // Bresenham, drawn to fraction k
  x0|=0;y0|=0;x1|=0;y1|=0;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1),m=Math.round(n*k);c.fillStyle=col;
  for(let i=0;i<=m;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,1);
}
function icon(c,kind,x,y,out){
  const n=kind.length,left=kind[0]=='<';
  const tri=(ox,oy,k)=>{c.fillStyle=k;for(let i=0;i<n;i++)for(let q=0;q<5;q++){const h=9-2*q,px=left?x+i*6+4-q:x+i*6+q;c.fillRect(px+ox,y+q+oy,1,h);}};
  if(out)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])tri(a,b,out);
  tri(0,0,'#ffffff');return n*6+3;
}
const AMBER='#f0c850',WHITE='#ffffff',OUT='#0a0808';
```

### 10.2 HUD, top left

| Item | Spec |
|---|---|
| Position | Native (12, 33), i.e. x ≈ 48 px, y ≈ 135 px |
| Icon | `◀◀`, `▶` or `▶▶` as solid triangles, 5 wide × 9 tall native px |
| Words | White |
| Numbers | Amber `#f0c850`: `DAY` white, `5` amber |
| Change | 1-frame blink off, then the new text. No slide or fade |

### 10.3 Labels

| Item | Spec |
|---|---|
| Line 1 | White, what it is: `PLATELETS` |
| Line 2 | Amber, what it does: `PLUG THE HOLE`. 11 native px below |
| Leader | 1-px white line, vertical or diagonal, from under the text to the target |
| Target dot | 3×3 white square on a 5×5 dark square |
| In | Leader grows over 0.14 s; text types at 0.022 s per letter, starting 0.08 s later |
| Out | Leader retracts over the last 0.14 s; the text goes with it |
| Tracking | The dot follows its moving target every frame. The text does not move |
| Background | None over the dark void. Over a bright exterior, add a 1-px `#0a0808` outline on all 8 sides |
| Max width | ~19 letters per line for a label near the left edge |

V1 and V2 use one-line labels; V3 uses the two-line form. **Use two lines:** the second line carries the explanation, which is the "description" part of the format.

```js
export function drawHud(c,t,TL,target,outlined){
  c.clearRect(0,0,270,480);const out=outlined?OUT:null;
  for(const [a,b,ic,w] of TL.hud)if(t>=a&&t<b){
    if(t-a<0.05)continue;                                             // 1-frame blink on change
    const x=12+icon(c,ic,12,33,out);let px=x;
    for(const part of w.split(' ')){text(c,part,px,34,/^\d+$/.test(part)?AMBER:WHITE,out);px+=(part.length+1)*ADV;}
  }
  for(const [a,b,l1,l2,x,y,id] of TL.labels)if(t>=a&&t<b){
    const tg=target(id);if(!tg)continue;
    const grow=Math.min(1,(t-a)/0.14),gone=Math.max(0,(t-(b-0.14))/0.14);
    const all=(l1+l2).length,n=Math.floor(Math.max(0,t-a-0.08)/0.022)+1;  // ~45 characters per second
    const full=gone>0?Math.floor(all*(1-gone)):Math.min(all,n);
    const w=Math.max(l1.length,l2.length)*ADV-1,bot=y+(l2?18:7);
    const sx=Math.round(Math.min(x+w,Math.max(x,tg[0]))),sy=bot+3;
    const k=gone>0?1-gone:grow;
    if(out)for(const [q,r] of [[1,0],[-1,0]])line(c,sx+q,sy+r,tg[0]+q,tg[1]+r,k,out);
    line(c,sx,sy,tg[0],tg[1],k,WHITE);
    if(k>=1){c.fillStyle='#120808';c.fillRect(tg[0]-2,tg[1]-2,5,5);c.fillStyle=WHITE;c.fillRect(tg[0]-1,tg[1]-1,3,3);}
    if(t-a>0.08){text(c,l1.slice(0,full),x,y,WHITE,out);if(l2&&full>l1.length)text(c,l2.slice(0,full-l1.length),x,y+11,AMBER,out);}
  }
}
```

---

## 11. Script

### 11.1 Voice

**There is no narrator** [M: captions contain only "[music]"]. The script is the HUD plus labels, roughly 35–50 words in total in the references (the sample is wordier, about 70). It reads like a game's status screen: short, concrete, a little deadpan. Never "Did you know…", never a question, no jokes in the text, no call to action.

### 11.2 Label grammar

`NAME` (1–3 words) + `VERB + OBJECT` (2–4 words, present tense, everyday verb)

| Good | Bad | Why |
|---|---|---|
| PLATELETS / PLUG THE HOLE | PLATELET AGGREGATION | Jargon, no action |
| MACROPHAGE / EATS RED CELLS | MACROPHAGES CLEAR DEBRIS VIA PHAGOCYTOSIS | Too long |
| ORBITAL BONE / STAYS INTACT | BONE OK | Not a fact worth knowing |
| FIBRIN / TIES THE CLOT | FIBRIN HELPS HEALING | Vague verb |

- Real anatomical name on line 1, a verb a ten-year-old knows on line 2. That contrast is the voice.
- Good verbs: plug, tie, eat, leak, weave, drain, feed, seal, crack, lock, spread, close.
- Name the **object** too (`ASPHALT`, `CONCRETE EDGE`, `KNIFE TIP`). It is a character.
- Include one **surprise**: what did *not* break (V3's eyeball) or what never fully recovers (the sample's scar).

### 11.3 Time words

`REWIND` → `SLOW` → `MINUTES` → `HOURS` → `DAY 1`, `DAY 2` … → `WEEK 1` … → `MONTHS`. Time accelerates: early steps are minutes, late steps are weeks. **Only one time unit per stage**, and the number always goes up.

### 11.4 Story formula

1. **Ouch** (0–1.6): something ordinary goes wrong.
2. **How bad?** (1.6–2.5): the worst view, no explanation yet.
3. **Wait, go back** (2.5–2.9): the promise that it will be explained.
4. **What broke** (2.9–5.0): name the object, the layer it goes through, the thing that tears.
5. **Emergency** (5–9): blood, plug, net.
6. **Clean-up** (9–13): guards, then giants.
7. **Rebuild** (13–19): supply lines, weaving, new surface.
8. **The mark it leaves** (19–end): one honest line, then back to frame 0.

### 11.5 Writing checklist

- [ ] One injury, one body part, one object
- [ ] 9–12 labels, each naming something visibly moving
- [ ] Every label ≤ 2 lines, every line ≤ 19 letters
- [ ] Each stage caused by the one before it
- [ ] Every biological claim and time checked against a medical source
- [ ] A stage that differs from the previous video
- [ ] Ends on a result, not a moral
- [ ] Makes sense with the sound off

**Accuracy.** Times are typical ranges, not promises. A safe order for skin wounds: clotting within minutes, neutrophils in the first day, macrophages around days 2–3, new vessels and collagen from about days 4–5 for a few weeks, scar remodelling for months. A scar never regains full strength, which is why the sample says `STRONG NOT PERFECT`.

**Tone for serious injuries.** Show an accident, never an attacker. No screams, no face in pain, no realistic wound. For knife injuries, the video explains healing and is not first aid. In particular, the blade leaves on screen only to move the story on, so put "leave the object in and call emergency services" in the description.

### 11.6 Example: the sample script

| Time | HUD | Label |
|---|---|---|
| 3.33 | `◀◀ REWIND` | |
| 3.73 | `▶ SLOW` | KNIFE TIP |
| 4.68 | | SKIN SPLITS / ALL LAYERS |
| 5.13 | | CUT VESSEL |
| 5.83 | `▶▶ MINUTES` | RED BLOOD CELLS / POUR OUT (from 6.13) |
| 7.73 | | PLATELETS / PLUG THE HOLE |
| 8.78 | | FIBRIN / TIES THE CLOT |
| 9.53 | `▶▶ HOURS` | SCAB (from 9.93) |
| 10.73 | `▶▶ DAY 1` | NEUTROPHILS / KILL GERMS |
| 11.53 | `▶▶ DAY 2 → 4` | MACROPHAGES / EAT THE MESS (from 12.28) |
| 14.23 | `▶▶ DAY 6` | NEW VESSELS / FEED THE REPAIR |
| 15.43 | `▶▶ WEEK 1` | FIBROBLASTS / WEAVE COLLAGEN |
| 17.33 | `▶▶ WEEK 2` | NEW SKIN / CLOSES THE GAP |
| 18.83 | `▶▶ WEEK 3` | SCAR / STRONG NOT PERFECT (from 19.58) |
| 21.43 | `▶▶ WEEK 4 → MONTH 6` | THIN SCAR (from 22.18) |

---

## 12. Music

### 12.1 What the references do [M]

| | V1 | V2 | V3 |
|---|---|---|---|
| Tempo | 144 BPM | 144, then 160 from ~15.3 s | ~148 BPM |
| Key colour | A♭ major / C minor pentatonic | G major / E minor | A minor / C major, with a rising chromatic bass at 8.4–10.4 s |
| Loudness | −16.0 dB RMS | −16.3 | −17.3 |
| Peak | ≈ −2.8 dBFS in all three | | |
| Loudest part | Slow replay, 3.5–5 s | 3.5–4 s | The hits, 0.5–1 s and 3–4 s |
| Quietest part | ~10–13 s | ~10–14 s | ~11–13.5 s |

One beat at 144 BPM is **0.4167 s**. Put the big story beats on it.

### 12.2 The four voices

Limit yourself to what an old console could play. The limit *is* the style.

| Voice | Job | Settings |
|---|---|---|
| Pulse 1 | Lead melody, and most sound effects | 25 % duty, vibrato 6 Hz ± 0.6 % after 0.14 s |
| Pulse 2 | Fast arpeggio and echo | 12.5 % duty, chord notes switching at ~30 Hz |
| Triangle | Bass | 16 stepped levels, root / octave / root / fifth in 8ths |
| Noise | Drums and impacts | 15-bit shift register; a short loop gives a metallic buzz |

- Volume moves in **15 steps**, never smoothly.
- **No reverb, no samples, no filters, no stereo width.** One dotted echo on the lead is allowed.
- Kick: triangle falling 210 → 42 Hz in 0.13 s. Snare: 9 kHz noise plus triangle 260 → 150. Hat: 28 kHz noise for 30 ms.
- Kick on nearly every beat, snare every second beat, hats in 8ths or 16ths [M].

The whole voice engine is about two dozen lines of numpy:

```python
# ---------- voices ----------
def hz(n): return 440*2**((n-69)/12)
def steps(x,n): return np.round(x*n)/n                                   # stair-stepped volume / pitch, the console sound
def phase(f,n): return np.cumsum(np.broadcast_to(f,(n,))/SR)
def pulse(f,n,duty=.25): return np.where(phase(f,n)%1<duty,1.,-1.)
def tri(f,n): p=phase(f,n)%1; return np.round((4*np.abs(p-.5)-1)*7.5)/7.5  # 16 levels up, 16 down
def _lfsr(short):
    r=1; o=[]
    for _ in range(93 if short else 32767):
        b=(r^(r>>(6 if short else 1)))&1; r=(r>>1)|(b<<14); o.append(1. if r&1 else -1.)
    return np.array(o)
LF={0:_lfsr(0),1:_lfsr(1)}
def noise(rate,n,short=0): return LF[short][(np.cumsum(np.broadcast_to(rate,(n,))/SR)).astype(int)%len(LF[short])]
def env(n,a=.002,d=None,hold=0.,end=0.):                                   # attack, then 16-step decay
    t=np.arange(n)/SR; d=d or n/SR
    e=np.clip(1-(t-a-hold)/max(d-a-hold,1e-4),end,1)*np.clip(t/a,0,1); return steps(e,15)
def sweep(a,b,n,curve=1.): return a*(b/a)**(np.linspace(0,1,n)**curve)
def put(buf,t,x,g):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    m=min(len(x),len(buf)-i); buf[i:i+m]+=x[:m]*g
def n_(s): return max(8,int(s*SR))
def add(a,b): o=np.zeros(max(len(a),len(b))); o[:len(a)]+=a; o[:len(b)]+=b; return o   # layers may differ in length
```

### 12.3 Melody

Short pentatonic runs in 8ths, a held note every bar or so, an octave jump for excitement. Bright and busy, **like a platform-game level theme**, playing cheerfully over something awful. **Write your own tune.** Do not copy a reference melody or any game's theme.

### 12.4 Arrangement follows the story

| Part (sample times) | Music |
|---|---|
| 0–3.33 Hit, pour, dive | Full hook from the very first frame |
| 3.33–3.73 Rewind | **Complete silence** under the tape effect |
| 3.73–5.83 Slow replay | One held low note plus heartbeat kicks. Sound effects lead |
| 5.83 Bleeding | **Full groove drops exactly on the first blood.** The biggest musical moment |
| 12.5–14.2 Clean-up | Breakdown: drums thin out, about 4–6 dB quieter |
| 14.2–20.8 Rebuild | Groove returns brighter, climbing. V2 speeds up to 160 here |
| 20.8–end | Resolve to the major key; the last bar leads back into the first |

### 12.5 Mix

- Target −16 to −15 dB RMS, peak −2.8 dBFS, gentle soft-clip. The sample measures −15.3 and −2.8.
- Effects duck the music: ×0.5 for hits, slices, spurts and crashes; ×0.62 for small healing sounds; ×0.78 for the rest; ×0.9 under the long pour, so the tune keeps going.
- Mono is fine and authentic.

---

## 13. Sound effects: one per action

**Rule: if it moves with intent, it makes a sound, and no two actions share one.** Each effect lands on the exact frame of its action, lasts as long as the action does, and its pitch follows the motion: up for opening, growing and rising; down for falling, sinking and settling.

### 13.1 Recipe table (sample)

| Action | Name | Recipe | Length |
|---|---|---|---|
| Object falls | `fall` | 12.5 % pulse 1500 → 320 Hz | 0.3 |
| Hit | `hit` | Triangle 240 → 38 + noise 14k → 1.2k | 0.45 |
| Blade out | `schwing` | Pulse 900 → 3400 + rising noise | 0.25 |
| Injury blooms | `bloom` | Pulse 520 → 170 | 0.45 |
| Reticle locks | `lock` | 3 beeps: notes 88, 88, 93 | 0.25 |
| Crash zoom | `crash` | Pulse 140 → 1900 + noise 1.5k → 26k, swelling | 0.5 |
| Scanner wipe | `wipe` | Noise 4k → 30k → 6k + pulse 700 → 2200 | 0.28 |
| Tape rewind | `rewind` | Pulse 300 → 2600 with 12-step wobble + 30 Hz tremolo + metallic noise | 0.4 |
| Object descends slowly | `descend` | Noise 900 → 5200 swelling + triangle 160 → 70 | 0.45 |
| Touches skin | `thud` | Triangle 170 → 46 | 0.2 |
| Cuts a layer | `slice` | Noise 20k → 5k gated at 38 Hz + triangle 120 → 50 | 0.35 |
| Vessel snaps | `snap` | 3 zaps 2600 → 260 + noise | 0.35 |
| Blood spurts | `spurt` | Noise 3k → 15k + triangle 190 → 620 + pulse 700 → 240. One per visible jet, on the beat | 0.2 |
| Blood pours | `pour` | Quiet noise bed near 3.8 kHz pulsing on the beat + ~17 wet triangle blips a second | as long as it runs |
| Blood lands | `splat` | Noise 9k → 1.4k + triangle 300 → 55 + 5 pulse blips | 0.2–0.3 |
| Last drops | `drip` | 3 rising triangle blips 420 → 1250 | 0.4 |
| Cells spill, no pour | `bubbles` | 11 rising triangle blips. For small wounds; not used in the sample now | 1.7 |
| Platelets stick | `ticks` | 8 climbing pulse ticks from note 84 | 0.8 |
| Fibrin threads | `zips` | 9 fast pulse zips up to 2600 | 0.85 |
| Scab settles | `settle` | Pulse 620 → 120 + noise | 0.5 |
| Neutrophils attack | `blips` | 7 pulse blips 1700 → 1100 | 1.1 |
| Macrophage eats | `gulps` | 6 triangle gulps 760 → 150 + pulse 500 → 140 | 1.8 |
| Vessel grows | `grow` | Pulse rising from note 57 to 81 with vibrato | 0.9 |
| Collagen weaves | `weave` | 16 noise clicks + rising pulse | 1.6 |
| Skin closes | `rise` | 10-note rising scale | 1.1 |
| Scab breaks off | `crunch` | 6 bursts of metallic noise | 0.4 |
| Healed or result | `chime` | Notes 84, 88, 91 | 0.6 |
| Pull-out | `pull` | Pulse 1500 → 180 + falling noise | 0.7 |

Notes are MIDI numbers. Gains: hit .55, thud .6, slice .5, snap and splat .45, rewind, crash and spurt .42, wipe .4, pour .26, small healing sounds .45–.6, the rest .3.

**Layering a pour:** one long `pour` as the bed, a `spurt` on each heartbeat, a `splat` when the stream lands, `drip` as it ends.

### 13.2 More actions, from the references [M] and by extension [S]

| Action | Recipe | From |
|---|---|---|
| Skid or scrape | 0.6 s of mid noise, gated, with a thud on each beat | V1 |
| Mallet swing | Rising noise 0.1 s, then a low hit with a ringing tone; music ducks hard | V3 |
| Pressure on bone | Loud low rumble with vibrato, 0.6 s | V3 |
| Bone cracks | Irregular short noise bursts, one per star spark | V2 |
| Capillaries tear | 3 descending zaps | V3 |
| Swelling | Drone rising slowly over 3 s, **cut dead** at the peak | V3 |
| Draining | The same drone falling slowly | V3 |
| Osteoblasts build | Dense dry clicks | V2 |
| Timer steps | One rising tick per number | V3 |
| X-ray scan | Rising zip, then a held chord | V3 |
| Burn sizzle | High noise with random gating, falling in volume | [S] |
| Splinter or needle in | Very short 3 kHz pulse + tiny thud | [S] |
| Bite | Two thuds 40 ms apart + metallic crunch | [S] |

### 13.3 Definition

Effects live in `timeline.json` as `[time, name, duration]`, next to the visual beats. Picture and sound read the same file, so they cannot drift apart. Recipes from `make_audio.py`:

```python
def fx(name,L):
    n=n_(L); u=np.linspace(0,1,n)
    if name=='fall':   return .6*pulse(sweep(1500,320,n),n,.125)*steps(.25+.75*u,15)                         # falling whistle
    if name=='hit':    return 1.1*tri(sweep(240,38,n,.4),n)*env(n)+.9*zz(sweep(14000,1200,n),n,.22)          # body thud + noise crack
    if name=='schwing':return .5*pulse(sweep(900,3400,n,.5),n,.125)*env(n)+.35*zz(sweep(6000,30000,n),n)     # blade leaving
    if name=='bloom':  return .55*pulse(steps(sweep(520,170,n)/20,1)*20,n,.5)*env(n)                         # bruise / blood spreading
    if name=='lock':   return many(L,3,lambda u,r:pulse(hz(88 if u<1 else 93),n_(.05),.25)*env(n_(.05)),0)*.6  # reticle beeps
    if name=='crash':  return .55*pulse(sweep(140,1900,n,1.8),n,.25)*steps(u,15)+.45*noise(sweep(1500,26000,n),n)*steps(u**1.5,15)
    if name=='wipe':   return .8*noise(np.r_[sweep(4000,30000,n//2),sweep(30000,6000,n-n//2)],n)*steps(np.sin(np.pi*u),15)+.25*pulse(sweep(700,2200,n),n,.125)*env(n)
    if name=='rewind': f=sweep(300,2600,n)*(1+.35*np.sign(np.sin(2*np.pi*12*u*L/.4*1.0))); return .55*pulse(f,n,.125)*(.55+.45*np.sign(np.sin(2*np.pi*30*u*L)))+.3*noise(12000,n,1)*steps(1-u,15)
    if name=='descend':return .45*noise(sweep(900,5200,n),n)*steps(u,15)+.3*tri(sweep(160,70,n),n)
    if name=='thud':   return 1.2*tri(sweep(170,46,n,.5),n)*env(n)
    if name=='slice':  return .8*noise(sweep(20000,5000,n,.6),n)*env(n)*(.6+.4*np.sign(np.sin(2*np.pi*38*u*L)))+.6*tri(sweep(120,50,n),n)*env(n)
    if name=='snap':   return many(L,3,lambda u,r:add(pulse(sweep(2600-600*u,260,n_(.1)),n_(.1),.25)*env(n_(.1)),.6*zz(16000,n_(.05))),0)*.7  # vessel tearing: 3 zaps
    if name=='bubbles':return many(L,11,lambda u,r:tri(sweep(300+500*r.random(),900+700*r.random(),n_(.075)),n_(.075))*env(n_(.075)),.5)*.7  # water-drop blips
    if name=='ticks':  return many(L,8,lambda u,r:pulse(hz(84+[0,3,5,7,10,12,15,17][int(u*7)]),n_(.035),.5)*env(n_(.035)),0)*.5           # platelets snapping on
    if name=='zips':   return many(L,9,lambda u,r:pulse(sweep(600+300*u,2600,n_(.06)),n_(.06),.125)*env(n_(.06)),.2)*.5                  # fibrin threads
    if name=='settle': return .55*pulse(sweep(620,120,n),n,.5)*env(n)+.5*zz(2600,n,.18)                       # scab hardening
    if name=='blips':  return many(L,7,lambda u,r:pulse(sweep(1700,1100,n_(.05)),n_(.05),.25)*env(n_(.05)),.4)*.45                        # neutrophils arriving
    if name=='gulps':  return many(L,6,lambda u,r:add(tri(sweep(760,150,n_(.13),.7),n_(.13))*env(n_(.13)),.25*pulse(sweep(500,140,n_(.09)),n_(.09),.5)*env(n_(.09))),.25)*.8
    if name=='grow':   return .5*pulse(sweep(hz(57),hz(81),n)*(1+.03*np.sin(2*np.pi*9*u*L)),n,.25)*steps(np.sin(np.pi*u)**.6,15)
    if name=='weave':  return many(L,16,lambda u,r:zz(24000 if r.random()>.5 else 15000,n_(.025))+.6*pulse(1300+500*u,n_(.025),.125)*env(n_(.025)),.1)*.45
    if name=='rise':   return many(L,10,lambda u,r:pulse(hz([60,62,64,67,69,72,74,76,79,84][int(u*9)]),n_(.08),.25)*env(n_(.08)),0)*.5
    if name=='crunch': return many(L,6,lambda u,r:zz(5000+6000*r.random(),n_(.05),None,1),.4)*.6+0
    if name=='chime':  return many(L*.45,3,lambda u,r:pulse(hz([84,88,91][int(u*2)]),n_(.32),.5)*env(n_(.32)),0)*.45
    if name=='pull':   return .5*pulse(sweep(1500,180,n),n,.25)*env(n)+.35*noise(sweep(22000,2000,n),n)*env(n)
    # blood kit: the pour is a wet low bed, each spurt a short squirt, each landing a splat
    if name=='spurt':  return .7*noise(sweep(3000,15000,n,.5),n)*env(n)+.55*tri(sweep(190,620,n,.6),n)*env(n)+.25*pulse(sweep(700,240,n),n,.5)*env(n)
    if name=='pour':   # bed of noise that pulses on the beat + random wet blips riding on it
        t=np.arange(n)/SR; e=np.minimum(1,u*8)*np.minimum(1,(1-u)*5)*(.55+.45*np.exp(-((t/BEAT)%1)*3))
        return .5*noise(3800+1500*np.sin(2*np.pi*5*t),n)*steps(e,15)+.6*many(L,int(L*17),lambda u,r:tri(sweep(200+260*r.random(),520+520*r.random(),n_(.045)),n_(.045))*env(n_(.045)),.9,5)[:n]
    if name=='splat':  return .9*zz(sweep(9000,1400,n),n,.12)+.8*tri(sweep(300,55,n,.4),n)*env(n)+.3*many(L,5,lambda u,r:pulse(sweep(900,300,n_(.03)),n_(.03),.5)*env(n_(.03)),.8,9)[:n]
    if name=='drip':   return many(L,3,lambda u,r:tri(sweep(420+80*r.random(),1250,n_(.055)),n_(.055))*env(n_(.055)),.5,11)*.7
    raise KeyError(name)
```

---

## 14. Adapting to any injury

Change five things: **object, outside view, layer stack, damage shape, stage list.** Keep the template, HUD, camera rule and sound engine.

| Injury | Outside | Object inside | Damage | Stages that differ | Signature sound |
|---|---|---|---|---|---|
| **Scraped knee** (V1) | Knee skids on road | Rough grey slab dragged sideways | Shallow wide crater, grit | Bacteria, scab lifts off in pieces | Gated scrape |
| **Paper cut** | Fingertip on a page edge | Thin white sheet | Hairline slit, epidermis only | Very short: nerve spark, seal, done | High zip |
| **Bruise** (V2, V3) | Shin on step, mallet on face | Concrete edge, wooden arc | Skin intact, vessels torn, dome swells | Colour arc purple → green → yellow, lymph drains | Rising drone |
| **Black eye** (V3) | Face profile | Mallet | Thin skin, loose tissue fills | "What did not break" labels | Hit + ring |
| **Bone fracture** | Forearm in a fall | Pressure bar only | Zigzag crack, periosteum torn | Soft callus → hard callus → remodelling | Crack bursts |
| **Sprained ankle** | Foot rolls | None; joint angle changes | Ligament fibres fray | Swelling, new fibres align | Rubber-band twang |
| **Burn** | Hand on a pan | Glowing red-orange surface | Top layers pale, blister lifts | Fluid pool, new skin under the roof | Sizzle |
| **Splinter** | Finger on wood | Brown spike stays in | Narrow channel, object left behind | Neutrophils surround it, pushed out | Tiny pop |
| **Bee sting** | Forearm | Barbed stinger, pumping sac | Venom cloud, vessels widen | Mast cells burst, swelling, fade | Buzz + squirt |
| **Blister** | Heel in a shoe | Shoe edge rubbing sideways | Epidermis separates, clear fluid | Reabsorb, new layer | Squeaks |
| **Tooth cavity** | Tooth close-up | Bacteria colony, acid | Enamel pit → dentin → pulp | No self-repair: ends on a filling | Drill |
| **Nail avulsion** | Fingertip | Door edge | Nail lifts, bed bleeds | Nail grows from the root | Snap |
| **Animal bite** | Forearm | Two tooth points | Two deep pits, crushed edges | Heavy bacteria, more neutrophils | Double thud |
| **Knife stab** (sample) | Falling kitchen knife, thigh | Steel blade | Narrow deep channel, cut vessel | Every stage, deepest repair, permanent scar | Slice + snap |

**Scale the stage list with severity.** Paper cut: 4 stages. Scrape: 7. Bruise: 7. Stab: 9–10. Keep the total length near 24 s by giving a small injury longer stages, not extra ones.

**How to design a new one, in order:**
1. List the real layers at that spot, top to bottom.
2. Decide the deepest layer reached. That fixes the wound depth.
3. List who responds and in what order, from a medical source.
4. Give each responder one verb, one colour, one sound.
5. Pick the exterior pose whose wound axis points straight down the screen.
6. Fill in `timeline.json`, starting with the title, "How a … Works" (17.1). Only then write shaders.

---

## 15. three.js pipeline

### 15.1 Files

The stab-wound kit. `cleave_8bit/` has the same layout, plus `src/head.js`, `src/caster.js` and `src/slashes.js` for its characters and `cast/` for the other two.

```
demo_8bit/
  index.html        import map → three.module.js
  timeline.json     title, beats, HUD, labels, sound cues, cover — single source of truth
  src/util.js       colour-management switch, easing, keyframes  (import first)
  src/exterior.js   limb, clothes, surface detail, blood, impact kit, crash zoom, reticle
  src/props.js      kitchen, knife and shoe drawn as pixel canvases
  src/anatomy.js    cutaway shader, cells, wound state, inside camera
  src/hud.js        pixel font, HUD, labels, leaders
  src/main.js       render targets, compositor, renderFrame(n)
  make_audio.py     music + effects → render/audio.wav
  render.py         headless capture → stills or all frames
  cover.py          thumbnail → render/cover.jpg
  render/youtube.txt  title and description, written by hand
```

### 15.2 Frame flow

```
frame n → t = n / fps
  exterior scene (ortho camera)  → 270×480 target, NearestFilter ┐
  anatomy plane (one shader)     → 270×480 target, NearestFilter ├→ compositor → canvas
  HUD canvas + impact canvas     → 270×480 textures              ┘   (wipe, glow, tape effect)
```

**Everything is a pure function of `t`.** No physics, no accumulated state, no `Math.random()`; use a seeded hash. That is what makes rewind, looping and re-rendering a single frame possible.

Rewind works by remapping time for the cutaway only:

```js
function tissueTime(t){                                                // worst state first, then rewind, then replay
  if(t<B.rewind)return B.bleed+1.05+(t-B.worst)*.35;if(t<B.slow)return lerp(B.bleed+1.2,B.slow,smooth(seg(t,B.rewind+.04,B.slow-.04)));return t;}
window.renderFrame=(n,q=.92)=>{const t=n/TL.fps;
  const inA=t>=B.wipeIn&&t<B.wipeOut+.24;
  F.uT.value=t;F.uWipe.value=t<B.wipeOut?easeOut(seg(t,B.wipeIn,B.wipeIn+.2))*1.1:1.1*(1-smooth(seg(t,B.wipeOut,B.wipeOut+.22)));F.uGlow.value=F.uWipe.value>0&&F.uWipe.value<1.05?1:0;
  F.uVhs.value=t>=B.rewind&&t<B.slow?1:0;
  let info=null;const showE=t<B.wipeIn+.25||t>=B.wipeOut;
  if(showE){info=ext.update(t);ext.fx(fx.c,t,info);fx.t.needsUpdate=true;R.setRenderTarget(rtExt);R.render(ext.scene,ext.cam);}
  if(inA){const tt=tissueTime(t);ana.update(tt);ana.camera(tt);R.setRenderTarget(rtAna);R.render(ana.scene,ana.cam);}
  const bright=t>B.wipeOut+.2;
  drawHud(hud.c,t,TL,id=>id==='ext'?(info?info.toCell(W.x+1,W.y+3).map(Math.round):null):ana.target(id),bright);hud.t.needsUpdate=true;
  R.setRenderTarget(null);R.render(post,pc);return R.domElement.toDataURL('image/jpeg',q);};
```

### 15.3 `timeline.json`

```json
{
  "title": "How a Stab Wound Works",
  "fps": 30, "bpm": 144, "duration": 24.1667, "frames": 725,
  "beats":  { "impact": 0.30, "pull": 0.72, "wipeIn": 2.833, "rewind": 3.333, "slow": 3.733, "bleed": 5.833, "wipeOut": 21.033 },
  "hud":    [ [5.833, 9.533, ">>", "MINUTES"] ],
  "labels": [ [7.733, 8.733, "PLATELETS", "PLUG THE HOLE", 164, 104, "platelet"] ],
  "sfx":    [ [7.733, "ticks", 0.80] ],
  "cover":  { "ext": 0.80, "ana": 5.5, "shift": [28, 62], "split": 268, "from": 172, "text": [ ["STAB WOUND", 4, 92, "#f0c850"] ] }
}
```

| Array | Fields |
|---|---|
| `hud` | start, end, icon (`<<`, `>`, `>>`), text |
| `labels` | start, end, line 1, line 2, x, y on the 270×480 grid, target id |
| `sfx` | time, recipe name, duration |

This is a shortened example; see the real file for all entries. Make `duration` a whole number of beats, or the music will not loop: 58 beats at 144 BPM = 24.167 s.

### 15.4 three.js rules that bite

- `ShaderMaterial` compiles as GLSL ES 3.00. Leave `glslVersion` unset, use `texture()`, and never name a variable `texture`.
- Do not name uniforms `position`, `normal`, `uv`, `modelViewMatrix` or `cameraPosition`.
- An `InstancedMesh` shader must apply `instanceMatrix` itself. Set `frustumCulled = false` if you offset vertices.
- `ShaderMaterial` works only with `WebGLRenderer`, not `WebGPURenderer`.
- Set `NearestFilter` for min and mag, `generateMipmaps = false`, `antialias: false`, pixel ratio 1.
- `RenderPixelatedPass` is the stock alternative for quick tests. It is not used here because this style needs a wipe between two scenes, blood drawn on exact cells, and text on its own layer.
- Log `renderer.debug.onShaderError`, or a failed shader is just a black frame.

### 15.5 Runbook

Setup needs Python with numpy, Pillow and Playwright (Chromium), plus ffmpeg. three.js is loaded from `node_modules/three` in the channel folder. If it is missing, run `npm install` there.

1. Copy the kit:

```powershell
Copy-Item -Recurse cleave_8bit my_injury_8bit
```

   Remove the other characters from the copy, they stay in the original:

```powershell
Remove-Item -Recurse my_injury_8bit/cast
```

   For the Adapting Monster or the Blood Shooter, copy only their kit instead:

```powershell
Copy-Item -Recurse cleave_8bit/cast/blood_shooter my_injury_8bit
```

   Clear the copied output if there is any, or a shorter film will end on leftover sample frames:

```powershell
Remove-Item -Recurse my_injury_8bit/render
```

   Keep the copy directly in `8bit-anime/`, beside `cleave_8bit/`. `index.html` loads three.js from `/node_modules/…`, and `render.py` serves only the folder above itself, so a copy deeper down (for example in `films/`) will not load. (The two kits in `cast/` find the channel folder on their own and run from any depth.) Then work from inside the copy:

```powershell
Set-Location my_injury_8bit
```

2. Edit `timeline.json`, then the exterior, then the cutaway. Check stills after each change:

```powershell
python render.py 0 0.3 1.4 2 2.7 3.5 5.2 6.8 9 12.8 16 20 22.3 24.1
```

3. Build the sound:

```powershell
python make_audio.py
```

4. Render every frame (about 40 s for the 725 frames in the sample):

```powershell
python render.py
```

5. Encode, from inside `render/`. Do not add `-shortest`; it drops the last frame.

```powershell
ffmpeg -framerate 30 -i frames/%05d.jpg -i audio.wav -vf scale=1080:1920:flags=neighbor -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k my_injury.mp4
```

6. Set the `cover` block in `timeline.json` and build the thumbnail, from the video's folder:

```powershell
python cover.py
```

7. Write `render/youtube.txt` (title and description) from the template in section 17.

8. Clean up as in 15.6.

### 15.6 After the video is finished: keep the video, delete the code

A standing rule from the channel owner. The project keeps one code folder per style; for 8-bit that is `cleave_8bit/`.

1. Copy the video, `cover.jpg` and `youtube.txt` to `videos/<slug>/` (the video is named `video.mp4`). Compare file hashes with the originals.
2. A new character or prop the owner wants to see again goes into `cleave_8bit/cast/<name>/`, with a section in this guide.
3. Commit the video's code to Git, so it can be brought back if the owner asks for a change.
4. Delete the video's folder, including frames, WAV and MP3. Never delete `cleave_8bit/`, `node_modules/` or anything in the other two channel folders.
5. Commit the removal. To get an old folder back: `git restore --source <commit> -- <folder>`. All kits made before 23 December 2026 are in commit `94afe0d`, from before the project was split by channel: run the command from the `ReelGen` root, and the folder appears there. To run such a kit, move it into `8bit-anime/` and change `../demo/node_modules` to `/node_modules` in its `index.html`.

---

## 16. Reference shot tables

Timings are read from frames sampled across each video, so treat them as ± 0.2 s. Each row has one main move. "Cutaway" is the inside view.

### 16.1 V1: scraped knee

| # | In | Purpose | Size · angle | Subject action | Move | Start → end | Sound | Dur |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 | The accident | Extreme close-up, side-on | Knee drops, hits at 0.1, skids; dust and bars | Hold + shake | Airborne knee → knee on road | Skid noise 0.2–0.85 | 0.9 |
| 2 | 0.9 | It is bad | Same | Dust dithers away, wound shows, reticle at 1.2 | Slow push | Knee → knee centred | Falling tones | 0.8 |
| 3 | 1.7 | Go inside | → macro | Ticks at the edges | Crash zoom | Knee → wound fills frame | Rising sweep | 0.3 |
| 4 | 2.0 | Worst state | Cutaway | Blood over crater, bacteria, grit | Hold | Scanner opens | Whoosh | 0.5 |
| 5 | 2.5 | Undo | Cutaway | Wound un-happens | Hold | Worst → healthy | Tape chirp; music out | 0.4 |
| 6 | 2.9 | What broke | Cutaway | ASPHALT descends, drags sideways 3.4–4.7; SKIN CELLS torn | Very slow push | Healthy → crater | Scrape + 4 thuds on beats | 2.0 |
| 7 | 4.9 | Emergency | Cutaway | RED BLOOD CELLS → PLATELETS → FIBRIN | Slow push | Crater → clot | Groove in; bloops; zips | 3.6 |
| 8 | 8.5 | Defence | Cutaway | Neutrophils leave the vessel; SCAB; MACROPHAGES 11.4 | Push | Clot → scab | Falling glide; gulps | 6.5 |
| 9 | 15.0 | Rebuild | Cutaway | SWEAT DUCT, NEW SKIN, epidermis closes, scab flies off | Push, then hold | Scab → EXTRA COLLAGEN | Up-chirps; crunch at 20.2 | 6.3 |
| 10 | 21.3 | Months pass | Close-up | WEEKS, MONTHS LATER; shadow bands sweep; SMALL KELOID | Hold | Scabbed knee → small scar | Falling glide, chord | 3.9 |
| 11 | 25.2 | Loop | Medium close | Knee lifts out, empty road with speed lines | Pull-back | Knee → frame 0 | Music turnaround | 1.5 |

### 16.2 V2: shin on a step

| # | In | Purpose | Size · angle | Subject action | Move | Start → end | Sound | Dur |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 | The accident | Close-up, side-on | Shin hits step edge at 0.1; starburst and ring | Hold + shake | Foot mid-step → contact | Noise hit | 0.3 |
| 2 | 0.3 | It is bad | Same | Bruise grows; HOURS at 0.8; lump swells; reticle 1.2 | Hold | Clean → purple lump | Falling tones, double beep | 1.4 |
| 3 | 1.7 | Go inside | → macro | Lump fills frame | Crash zoom | Shin → lump | Rising sweep | 0.3 |
| 4 | 2.0 | Worst, then undo | Cutaway | Dome, clot, cracked bone; rewind at 2.5 | Hold | Worst → healthy | Whoosh, tape chirp | 0.9 |
| 5 | 2.9 | What broke | Cutaway | CONCRETE EDGE dents skin 3.4; pressure bar travels down; BONE CRACK; TORN VESSELS | Locked | Healthy → damage | Crack bursts, noise swell | 1.6 |
| 6 | 4.5 | It fills | Cutaway | LIQUID BLOOD, dome rises; FIBRIN WEB; DARK CLOT | Locked | Flat → dome | Groove in; up-chirps | 3.5 |
| 7 | 8.0 | Clean-up | Cutaway | MACROPHAGES; BILIRUBIN green → yellow | Push 8–10, hold | ×1.0 → ×1.28 | Low warble | 3.8 |
| 8 | 11.8 | Repair | Cutaway | OSTEOBLASTS on the crack; LYMPH DRAIN; dome sinks | Pull-back 12–15 | ×1.28 → ×1.07 | Clicks, rising sweeps; 160 BPM at 15.3 | 8.1 |
| 9 | 19.9 | Aftermath | Close-up → medium | Yellow bruise fades while foot rocks; WEEK 4 | Wipe, pull-back, hold | Shin → frame 0 | Upbeat ending | 4.1 |

### 16.3 V3: black eye

| # | In | Purpose | Size · angle | Subject action | Move | Start → end | Sound | Dur |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.0 | Threat | Big close-up, left profile | Mallet waits 0.3 s, swings 0.4, hits 0.5; wedges and dotted rings | Hold + shake | Calm face → impact | Rising noise, big low hit | 0.7 |
| 2 | 0.7 | It is bad | Same | Bruise pink → purple; timer 2 → 15 MIN; reticle 1.5 | Hold | Clean → black eye | Rising ticks, beeps | 0.9 |
| 3 | 1.6 | Go inside | → macro | Face rotates | **Rolling** crash zoom, ~90° CCW | Face → eyelid | Whoosh | 0.5 |
| 4 | 2.1 | Worst, then undo | Cutaway | Bruise; rewind icon 2.3 | Hold | Worst → healthy | Silence, tape chirp | 0.6 |
| 5 | 2.7 | What broke, what did not | Cutaway | Wooden arc presses; ORBITAL BONE / STAYS INTACT; CAPILLARIES TEAR; EYEBALL / STAYS SAFE | Nearly locked | Healthy → torn | Rumble, 3 zaps | 3.8 |
| 6 | 6.5 | It fills | Cutaway | Timer 1 → 28 MIN; PLATELETS, FIBRIN, THIN SKIN, LOOSE TISSUE | Lateral drift | Normal → swollen | Drone rising, cut dead at 10.6 | 4.9 |
| 7 | 11.4 | Clean-up | Cutaway | DAY 1; MACROPHAGE / EATS RED CELLS | Push with speed lines, hold | ×1.09 → ×1.44 | Big whoosh, gulps | 4.6 |
| 8 | 16.0 | Drain | Cutaway | DAY 5 → 14; LYMPH VESSEL / DRAINS FLUID; purple → green → amber; REPAIRED | Pull-back | ×1.44 → ×0.91 | Drone falling, up-chirps | 5.9 |
| 9 | 21.9 | Return | Close-up → big close-up | Yellow bruise fades | Wipe up, rolling pull-back | Eyelid → face | Two whooshes | 1.7 |
| 10 | 23.6 | Proof and loop | Big close-up | X-ray window opens: HEALED / BONE INTACT; closes; blink 25.1 | Hold | Face → frame 0 | Zip, chord | 2.5 |

**What each one adds to the format:** V1 the time-lapse shadows and scab pieces; V2 the bone layer and the colour arc; V3 the two-line labels, minute timer, rolling zoom, "what stayed safe" and the x-ray ending. Take one of these extras per video, not all of them.

---

## 17. Title, thumbnail and description

Make these for **every** video, once the final render is checked. Don't wait to be asked.

| Deliverable | File |
|---|---|
| Thumbnail | `render/cover.jpg`: 2160×3840 (9:16), JPG, under 2 MB |
| Title and description | `render/youtube.txt`: one title, one description, ready to paste |

Approved example: `videos/stab-wound/cover.jpg` and `youtube.txt` beside it.

### 17.1 Title: always "How a … Works"

These videos teach something, so the title promises an explanation. The formula is fixed:

> **How a [injury] Works**

- Name the **injury**, not the healing, the weapon or the story: `How a Stab Wound Works`, not `How a Knife Stab Heals`.
- Use the word people say out loud: "Black Eye", not "Periorbital Hematoma". The real anatomical names belong in the labels.
- Title case. "An" before a vowel sound. Keep the **-s** on "Works"; the references drop it ("How Hematoma Work").
- Technique videos (2.6) name the **move**: `How Cleave Works`, `How a Black Flash Works`. Use "a" only if people say it that way. Never add the character or series name.
- One injury per title. No all caps, emoji, hashtags, "you won't believe", or second half after a dash or colon.
- Put the same title in `timeline.json`. It is a record only; it is never drawn in the video.

| Injury | Title |
|---|---|
| Knife stab | **How a Stab Wound Works** |
| Scraped knee | How a Scraped Knee Works |
| Paper cut | How a Paper Cut Works |
| Bruise | How a Bruise Works |
| Black eye | How a Black Eye Works |
| Bone fracture | How a Broken Bone Works |
| Sprained ankle | How an Ankle Sprain Works |
| Burn | How a Burn Works |
| Splinter | How a Splinter Works |
| Bee sting | How a Bee Sting Works |
| Blister | How a Blister Works |
| Tooth cavity | How a Cavity Works |
| Nail avulsion | How a Torn Nail Works |
| Animal bite | How an Animal Bite Works |

### 17.2 Thumbnail: outside on top, inside below

One picture that shows the whole idea: **the same object, half in the real world and half inside the body.** Videos with the Caster use the attack picture in 17.6 instead.

1. **Top half:** the outside view just after the hit. Object still in, first blood, the room recognisable.
2. **Split line:** a thin glowing teal line, the same one as the scan wipe.
3. **Bottom half:** the cutaway. The object **carries on at the same x position**, so the eye follows it down through the layers.
4. **Lettering:** two lines of the pixel font, `INSIDE A` in white and the injury in amber, both with a thick dark outline. It adds to the title instead of repeating it.

If nothing goes in (bruise, sprain, burn), line up the **damage** instead: the mark on the skin sits directly above the torn vessel or swollen tissue.

**Layout** (rows on the 480-row grid; ×8 for final pixels)

| Rows | What goes there |
|---|---|
| 0–60 | Nothing essential. A 3:4 crop removes it |
| 66–125 | Lettering, two lines |
| 125–265 | Object entering the body part, blood |
| 263–268 | Split line, a little below the middle |
| 268–420 | Layers and the object's lower part |
| 420–480 | Bonus detail (the cut vessel in the sample). A 3:4 crop removes it |

**Settings.** `window.renderCover()` in `src/main.js` stages the picture from the film's own scenes, and the `cover` block in `timeline.json` controls it. The video frames are not affected.

```json
"cover": {"ext": 0.80, "ana": 5.5, "shift": [28, 62], "split": 268, "from": 172,
          "text": [["INSIDE A", 3, 66, "#ffffff"], ["STAB WOUND", 4, 92, "#f0c850"]]}
```

| Key | Meaning |
|---|---|
| `ext` | Time of the outside view, in seconds. Pick a moment after the shock ring has gone and before the object lifts out |
| `ana` | Time of the inside view. Pick the deepest point, before cells and labels crowd it |
| `shift` | Moves the outside view right and down, in grid cells. Use it to line the object up with the cutaway |
| `split` | Row where the cutaway starts |
| `from` | First row of the cutaway to show. This skips the dark space above the skin |
| `text` | One entry per line: words, size, row, colour |

Lettering width is `(letters × 6 − 1) × size` cells, spaces included. Keep it under about 250 of the 270: size 4 fits 10 letters, size 3 fits 14.

Build it from inside the video's folder:

```powershell
python cover.py
```

It writes `render/cover.jpg` and `render/cover_check.jpg`, a sheet with the full picture, the 3:4 crop, and two phone sizes. Look at the sheet, then delete it.

**Thumbnail checks**
- [ ] Injury name readable in the smallest picture (110 px wide)
- [ ] The object, or the damage, lines up across the split
- [ ] Lettering and wound survive the 3:4 crop
- [ ] Lettering does not cover the wound
- [ ] No shock ring, HUD or labels in the picture
- [ ] No face in pain and no attacker (except in 17.6); blood stays flat and stylised (section 0)

### 17.3 Description

400–800 characters, plain and informative. Short sentences, no hype. In this order:

1. **Hook:** one question about the viewer's own body, then what the video covers.
2. **What happens:** the stages in screen order, with the same names, verbs and times as the labels.
3. **The surprise:** the one honest fact from the end of the video.
4. **Safety line:** "This shows how healing works. It is not first aid." Then the correct real-life action for **this** injury, looked up from a first-aid source. Small injuries need one short sentence; serious ones must say to call emergency services.
5. **Exactly three hashtags:** `#shorts #anatomy #pixelart`.

Check every fact and time against a medical source, and list the sources in the hand-over message, not in the description. If a page could not be opened and only a search excerpt was read, say so.

### 17.4 Approved example

`videos/stab-wound/youtube.txt`:

```text
TITLE
How a Stab Wound Works

DESCRIPTION
What happens inside your leg when a knife goes in? Here is the whole repair, from the first second to month six.

The blade splits every layer of skin and cuts a blood vessel. Within minutes, platelets plug the hole and fibrin ties the clot. On day 1, neutrophils kill germs. By days 2 to 4, macrophages eat the mess. Then new vessels grow, fibroblasts weave collagen, and new skin closes the gap.

The scar is strong, but at best it gets back to about 80% of normal skin.

This shows how healing works. It is not first aid. In real life, leave the object in, press around it and call emergency services right away. Healing times vary, and a deep wound needs a hospital.

#shorts #anatomy #pixelart
```

### 17.5 Hand-over and upload

Give the user the video, the thumbnail, the recommended title with two alternatives in the same "How a … Works" form, and the description. Alternatives for the sample: `How a Knife Wound Works`, `How a Deep Cut Works`.

The **user** uploads; never post for them. As of December 2026 a Short's thumbnail is set in YouTube Studio: Content → Shorts → the video → Thumbnail → Upload file → Save. The Shorts feed reportedly does not show it (channel page and search do), so frame 0 still has to work on its own (section 8.5).

### 17.6 Attack thumbnail: for videos with the Caster

The owner turned down the split picture for "How Cleave Works" and approved this one: **the Caster attacking the Fighter.** Approved example: `cleave_8bit/render/cover.jpg`.

Back to front:

1. **Room**, darkened, so both characters stand out.
2. **Fighter**, upper left, just after the hit: teeth clenched, brow down.
3. **Blood** thrown off the main cut. Keep it thin enough to see his face and chest.
4. **Slashes:** one long one through the Fighter, one short one behind.
5. **Caster**, right and in front, larger than the Fighter: arm thrown out, two fingers pointing at the cut, glare and one-sided grin.
6. **Lettering** at the bottom: `INSIDE` in white, the move in large amber letters, itself sliced in two.

The `cover` block in `cleave_8bit/timeline.json` controls it:

```json
"cover": {"ext": 1.0, "cam": {"z":0.88,"roll":0,"cx":17,"cy":24,"lean":4,"flap":0.9,"dim":0.68},
  "caster": {"scale": 1.65, "flick": 1, "x": 63, "y": 128, "pose": [[5,86],[1,65]]}, "spray": 72,
  "behind": [[62, 262, 9, 420, 15, 1], [190, 82, 47, 200, 10, 2]],
  "front": [],
  "text": [["INSIDE", 4, 326, "#ffffff"], ["CLEAVE", 7, 358, "#f0c850", 2]]}
```

| Key | Meaning |
|---|---|
| `ext` | Time of the outside view, in seconds |
| `cam` | Zoom, tilt and position of the view, the Fighter's lean, how far the cut cloth opens (`flap`), and room darkness (`dim`) |
| `caster` | Size, finger position, top-left corner in grid cells, and arm `pose` |
| `spray` | Number of blood drops. 110 hid the Fighter; 72 was approved |
| `behind`, `front` | Slashes behind or in front of the Caster: x, y, angle in degrees, length, half width, shape (0 needle, 1 heavy, 2 flare, 3 hollow, 4 hook) |
| `text` | Words, size, row, colour. A fifth number slices the word and shifts the halves by that many cells |

Build it with `python cover.py`, as in 17.2. The video frames are not affected.

**Checks**
- [ ] At 110 px wide it is clear who attacks whom, and the move's name is readable
- [ ] The fingers point at the cut, and no slash crosses either face
- [ ] Both faces and all lettering survive the 3:4 crop (rows 60–420)
- [ ] Both characters match their model sheets
- [ ] No character or series name

---

## 18. Final checklist

**Picture**
- [ ] Exterior and cutaway are both 270×480, upscaled ×4 with nearest-neighbour
- [ ] Pixel blocks stay the same size during the crash zoom
- [ ] No gradient, blur, bloom, vignette or anti-aliased edge anywhere
- [ ] Palette in the final frame matches the hex table (colour management switched off early enough)
- [ ] Dark 1-px outlines and light top rims on every inside shape
- [ ] Layers are the real ones for this body part, in the right order
- [ ] Nothing consequential is visible before its cause
- [ ] Every item in the detail checklist (4.7) that applies to this body part is present
- [ ] Blood pulses on the beat, falls, lands and collects; it does not hang in the air or end without a cause
- [ ] Labels stay readable where blood passes behind them

**Saved characters** (only if they appear)
- [ ] Fighter and Caster match `refs/characters_8bit/`: hair, face, clothes, markings, colours
- [ ] Faces stay calm in the film; the Caster never touches the Fighter
- [ ] No character or series name anywhere

**Direction**
- [ ] Hit by 0.5 s; inside by ~2.0 s and rewind at ~2.5 s, or ~2.8 and ~3.3 s when the pour is held
- [ ] Locked while it hurts, push for cells, pull back when healed
- [ ] No hard cuts
- [ ] A new event at least every 1.5 s
- [ ] Frame 0 works as a poster and matches the last frame

**Text**
- [ ] 5×7 font on the 270×480 grid; white names, amber jobs
- [ ] No more than two labels at once; every dot follows its target
- [ ] Readable at phone size; nothing in the bottom 18 % or right 12 %
- [ ] Facts and times checked against a medical source

**Sound**
- [ ] Every visible action has its own effect, on its exact frame
- [ ] Silence during the rewind; groove lands on the first blood
- [ ] Only pulse, triangle and noise voices; stepped volume; no reverb
- [ ] −16 to −15 dB RMS, peak about −2.8 dBFS
- [ ] Original melody; loops without a gap
- [ ] Listened to once on phone speakers

**Title, thumbnail, description**
- [ ] Title is "How a [injury] Works", or the move's name for a technique video (17.1)
- [ ] Thumbnail passes every check in 17.2, or in 17.6 if the Caster is in the video
- [ ] Description has the stages, the surprise, the safety line and three hashtags
- [ ] As detailed and as bloody as the approved sample, side by side

---

## 19. Confidence notes

**Measured directly:** pixel block sizes, font cell size, HUD position, palettes (from compressed video, so ± a few values per channel), tempo, loudness, template timing.

**Good estimates:** label start and end times, zoom amounts in V2 and V3, key colours of the music, sound-effect mapping. The sounds were matched to actions from spectrograms and timing, not by ear.

**Uncertain:**
- V1's total zoom inside the cutaway: somewhere between ×1.3 and ×2.
- Exact waveform settings and bass lines in the references. The lead fits a pulse wave; the bass is probably triangle or pulse.
- How the references were made. The art looks partly AI-assisted or hand-painted. The three.js method here recreates the look, not their process.
- Whether the "Ah" in V3's auto-captions at 16.6 s is a voice. It coincides with a synth sweep, so probably not.

**Sample versus references.** The sample is more detailed than the references outside (finer grid) and far bloodier. Its shapes come from code, so they are more regular than the references' hand-painted look. The blood kit and the detail list are the sample's own design, not something measured. The sample's sound was checked by measurement, not by ear.
