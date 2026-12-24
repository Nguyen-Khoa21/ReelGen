# Rules shared by the builders of the two films

You build half of a 64-second Vietnamese history Short: ink stickmen (paper-cut puppets) in a painted three.js 3D world. The voice, captions, timing and cut list are final. You write sets, characters and shots. The channel owner posts these videos: the look has to match, or beat, the reference film.

**Read first, in this order**
1. `C:/Users/Admin/ReelGen/lich-su-dieu-ky/STYLE_GUIDE_LICH_SU_DIEU_KY.md` (the rules; it wins over everything except your BRIEF).
2. Your film's `BRIEF.md` (shot table, costumes, who owns which file).
3. The reference film `C:/Users/Admin/ReelGen/lich-su-dieu-ky/films/dau-ho-quyen/src/`: `puppets.js`, `animals.js`, `sets.js`, `shots.js`, `dress.js`, `cast.js`, `engine.js`, `kit.js`. READ ONLY, never change that folder. Its lines are very long, so use `cut -c` or `sed -n`. Look at a few finished frames to see the level you have to reach: `ffmpeg -ss <s> -i C:/Users/Admin/ReelGen/lich-su-dieu-ky/videos/dau-ho-quyen/video.mp4 -frames:v 1 <your stills folder>/ref.jpg`.
4. Older films to borrow from, also read only: `C:/Users/Admin/AppData/Local/Temp/reel-old/films/{tien-giay-ho-quy-ly,pigeon-bomb,tham-hoa-erfurt-1184}/src/`.

**How the skeleton works**
- `src/setkit.js` exports the painting helpers for sets (paintTex, lit, box, cyl, plane, flat, sign, card, tree, hills, courtRoof, C, once, fg, reg, rows, inPool, life, D = dress.js, PRESETS ...). `flat(w, d, map, x, y, z)` takes a TEXTURE, `plane`/`box`/`cyl` take a material. A non-texture in `map` kills every frame with "reading 'elements'".
- `src/shotkit.js` exports what shots need (shot, put, camMove, day, puff, pop, hold, fitShadow, E, W, THREE, ease, easeIO, lerp, step, clamp01 ...).
- `sets_a.js` / `sets_b.js` export `builders = { name: (scene) => ({ g, tick(t), set(...) }) }`. `shots_a.js` / `shots_b.js` export `shots = [shot('S1a short name', (t, lt, dur, q) => {...}, opts), ...]`. The first word of a shot's name must equal its id in `src/cuts.js`. The merge files skip a half that does not load (console "SKIPPED ...") and show unwritten shots as an empty stage, so you can always work while the other half is broken.
- `q('từ')` = the time that word is spoken inside the shot, `q.end()` = the end of the last word. Tie each gag, sign and hit to its word with `q`, not with numbers typed by hand.
- Everything is a pure function of `t`: no Math.random, no state kept between frames (use the seeded `rng`).
- Do NOT edit: `engine.js, kit.js, world.js, timeline.js, setkit.js, shotkit.js, sets.js, shots.js, cuts.js, main.js, index.html, film_config.py, render.py`, captions, audio, `sfx_cues.py`, `cover.*`. If one of them has a bug, tell "main" through SendMessage. Edit only the files you own; for a change in the other builder's file, message them.

**Quality rules that get checked**
- Each wide shot has three layers: something in front (option `fg: [[kind, x, top, dist, scale]]` or a near object), the action, and a busy background with life in it. Never an empty floor or a blank sky.
- One clear idea per shot, readable in half a second on a phone. Subject big in the frame. One camera move per shot, always a small one, FOV 50-54. No two neighbouring shots with the same size and angle.
- Captions sit at y 1280-1410 of 1920 (centre 1345). Keep faces, signs and the key action above y=1240. Keep important things out of the outer 60 px and the bottom 350 px.
- Something moves in every shot from its first frame: people breathe, blink, talk, walk; water, cloth, smoke, leaves. The action starts early in the shot, not at its end (many shots last only 0.7-1.5 s).
- Faces show the emotion the voice speaks about. Hands touch what they hold. Feet stand on the ground. Nothing floats or cuts through something else.
- The colour of the set changes clearly from chapter to chapter (see the brief).
- Signs: large, short, correct Vietnamese diacritics. No blood, no bodies.
- Costumes and objects fit the country and the year in the brief.

**Work loop**
- Folder: your film's folder. The HTTP server is already running on the film's port; do not start or stop servers.
- `TAG=<a|b> python shotstills.py 0.5 S3 S4` renders one still per shot at 50% of its length into `render/<TAG>st50/` with contact sheets `sheet0.jpg`... `STILLS=<your folder> python render.py 412 420 428` renders chosen frames. LOOK at the pictures with the Read tool, compare them with the reference film, and fix what is weak. Do this for every shot at least at 0.15, 0.5 and 0.9, not only once at the end. The GPU is small and shared by four builders: render only your own shots, one render process at a time.
- Do not run the full film render, audio or export. Do not commit to git, do not delete anything outside your own stills folder, do not open other windows. Stop only processes you started yourself, by their id.
- Contact the other builder of your film by name with SendMessage (names in the brief) when your FIRST item is ready, and later if you need something from their files. Do not wait idly: build your sets with stand-in boxes until their part arrives.
- Finish only when all your shots exist, `python render.py 0` prints no error, warning or MISSING from your half, and you have looked at every shot at three moments. Final report (short): files written, shots you consider weakest and why, moments where a sound effect belongs (shot, word, sound), and anything unfinished. Be honest about what is weak.
