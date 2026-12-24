# The Secret Army of Artists and Rubber Tanks

A 60-second Ink Stickmen short (STYLE_GUIDE §10, STYLE_PLAYBOOK §8). The events are documented; the staging is ours, and the fact sheet says which is which.

- **Length:** 244 words, 65.7 s with the end hold; 36 shots.
- **Setting:** France, 1944, and the Rhine, March 1945.
- **Voice:** Nav, warm Southern storyteller (see Voice below).

---

## Plain script (for captions and reading)

> In 1944, four American soldiers picked up a forty-ton tank, and turned it around by hand. And two Frenchmen on bicycles saw the whole thing.
>
> You see, the tank was rubber, and the soldiers were artists. The army had gone recruiting in art schools, and built a secret unit of eleven hundred men, with one job: pretend to be somebody else's army.
>
> But how do you fool the enemy with a balloon? Well, a balloon is silent. So they recorded real tanks, and played them through speakers you could hear fifteen miles away. A balloon leaves no tracks. So they drew the tracks with a bulldozer. And a balloon can't talk. So they sewed on another division's patches, walked into the nearest café, and talked far too much.
>
> Then came the big one. In March 1945, two American divisions had to cross the Rhine, and the Germans were waiting on the other side. So a few miles away, a thousand men set out to look like forty thousand. They put up six hundred rubber tanks and guns. They filled the radio with fake orders. And all night long, they played the sound of trucks that weren't there.
>
> The German guns opened fire... on the balloons. And when the real divisions crossed, hardly anyone was there to stop them.
>
> It stayed secret for fifty years. And those two Frenchmen? Well, the guard had to tell them something. So he said, "The Americans are very strong."

---

## ElevenLabs v4 prompt (paste as-is)

```
In 1944, four American soldiers picked up a forty-ton tank, and turned it around by hand. And two Frenchmen on bicycles saw the whole thing.
You see, the tank was rubber, and the soldiers were artists. The army had gone recruiting in art schools, and built a secret unit of eleven hundred men, with one job: pretend to be somebody else's army.
[curious] But how do you fool the enemy with a balloon? Well, a balloon is silent. So they recorded real tanks, and played them through speakers you could hear fifteen miles away. A balloon leaves no tracks. So they drew the tracks with a bulldozer. And a balloon can't talk. So they sewed on another division's patches, walked into the nearest café, and talked far too much.
[serious] Then came the big one. In March 1945, two American divisions had to cross the Rhine, and the Germans were waiting on the other side. So a few miles away, a thousand men set out to look like forty thousand. They put up six hundred rubber tanks and guns. They filled the radio with fake orders. And all night long, they played the sound of trucks that weren't there.
The German guns opened fire... on the balloons. And when the real divisions crossed, hardly anyone was there to stop them.
It stayed secret for fifty years. And those two Frenchmen? Well, the guard had to tell them something. [knowing, satisfied] So he said, "The Americans are very strong."
```

---

## Beat map

Times are real: they come from `films/ghost-army/words.json` after the VO edit.

| # | Beat (§10.2) | Words | Time | Line opens with |
|---|---|---|---|---|
| 1 | Paradox hook | 25 | 0.0–8.1 | "In 1944, four American soldiers…" |
| 2 | "You see," context: rubber and artists | 37 | 8.1–17.9 | "You see, the tank was…" |
| 3 | Question pivot + three problems, three fixes | 66 | 17.9–35.4 | "But how do you fool…" |
| 4 | Escalation: the Rhine | 69 | 35.4–52.7 | "Then came the big one.…" |
| 5 | The proof | 8 | 52.7–55.3 | "The German guns opened fire...…" |
| 6 | What it bought | 13 | 55.3–58.2 | "And when the real divisions…" |
| 7 | Back to the hook | 18 | 58.2–63.0 | "It stayed secret for fifty…" |
| 8 | Button (the quote) | 8 | 63.0–65.7 | "So he said, "The Americans…" |

---

## Shot table

Start times and cameras are taken from `films/ghost-army/src/shots.js`. Each shot starts 2 frames before its cue phrase.

| Shot | Start | Cue phrase | Picture | Camera |
|---|---|---|---|---|
| S1a | 0.00 | (frame 0) | Four GIs hold a Sherman tank over their heads in a French field. | Push, FOV 52→50 |
| S1b | 4.09 | “and turned it” | From above: they walk the tank round in a circle. | From above. Push and truck right, FOV 54→52 |
| S1c | 5.67 | “And two Frenchmen” | Two Frenchmen stand by their bicycles and stare. | Push, FOV 52→50 |
| S2a | 8.04 (dissolve 6f) | “You see” | The tank back on the ground; a GI pokes the rubber. | Push, FOV 52→50 |
| S2b | 9.66 | “and the soldiers” | An art-school room. A soldier in a red beret paints a tank. | Push, FOV 50→48 |
| S2c | 11.19 | “The army had gone” | Poster: U.S. ARMY / ARTISTS WANTED. An officer recruits three students. | Push, FOV 52→50 |
| S2d | 13.23 | “and built a secret” | A crowd of soldiers. Sign: TOP SECRET / 1,100 MEN. | Pull back and rise, FOV 54 |
| S2e | 15.39 | “with one job” | Two GIs in front of a painted backdrop of somebody else's army. | Push, FOV 52→50 |
| S3a | 17.83 (dissolve 6f) | “But how do you” | A German lookout raises his binoculars. | Push, FOV 52→50 |
| S3aa | 18.66 | “the enemy” | The rubber tank seen through the binoculars. | Push, FOV 40 |
| S3b | 19.93 | “Well” | A GI beside the tank. Sign: PROBLEM 1 / NO SOUND. | Push, FOV 52→50 |
| S3c | 21.60 | “So they recorded” | A GI in sunglasses holds a microphone up to a real tank. | Push, FOV 52 |
| S3d | 23.11 | “and played them” | Night. Four big speakers on a half-track, yellow sound arcs. | Push, FOV 52→50 |
| S3e | 24.07 | “you could hear” | Map from above: rings spread out to 15 MILES. | From above. Pull back and rise, FOV 46 |
| S3f | 25.73 | “A balloon leaves” | Sign: PROBLEM 2 / NO TRACKS. | Push, FOV 52→50 |
| S3g | 27.33 | “So they drew” | A cheerful driver on a bulldozer leaves tracks behind him. | From above. Push and truck right, FOV 52 |
| S3h | 29.09 | “And a balloon” | A GI leans in to listen to the tank. Sign: PROBLEM 3 / NO GOSSIP. | Push, FOV 54→52 |
| S3i | 30.51 | “So they sewed” | Insert: a needle sews on the 30, then the 79 patch. | Push, FOV 44 |
| S3j | 32.54 | “walked into” | Two GIs walk up to a French café. | Push, FOV 52→50 |
| S3k | 33.89 | “and talked far” | They talk loudly at the table while a man listens from behind LE JOURNAL. | Push, FOV 52→50 |
| S4a | 35.31 (dissolve 8f) | “Then came the big” | Dawn on the river. Sign: THE RHINE / MARCH 1945. | Push, FOV 54→52 |
| S4b | 38.06 | “two American divisions” | Map: two blue arrows, 30TH and 79TH, cross the Rhine. | From above. Pull back and rise, FOV 46 |
| S4c | 40.07 | “and the Germans were” | German gunners wait behind a wall. | Low. Push, FOV 54 |
| S4d | 41.94 | “So a few miles” | Counter LOOKS LIKE 1,000 runs up to 40,000 as the crowd fills in. | Pull back and rise, FOV 54 |
| S4e | 45.57 | “They put up” | Rows of rubber tanks and guns fill a field. Sign: 600 RUBBER TANKS. | From above. Pull back and rise and truck right, FOV 54 |
| S4f | 48.08 | “They filled” | A radio operator reads out FAKE ORDERS as MOVE sheets fly about. | Push, FOV 54→52 |
| S4g | 49.84 (dissolve 6f) | “And all night” | Night. The speakers play; dotted outlines of trucks appear on the road. | From above. Push, FOV 54→52 |
| S5a | 52.66 | “The German guns” | A German officer shouts and the guns fire. | Push, FOV 54 |
| S5b | 54.29 | “on the balloons” | A shell hits a rubber tank, which sags. | Push, shake on the hit, FOV 52 |
| S5c | 55.19 (dissolve 6f) | “And when the real” | Boats full of soldiers cross the real river. | Push, FOV 50 |
| S5d | 56.58 | “hardly anyone” | One worried German is left behind the wall. | Push, FOV 52→50 |
| S6a | 58.13 (dissolve 8f) | “It stayed secret” | A TOP SECRET folder; the year runs from 1945 to 1996. | Push, shake on the hit, FOV 44 |
| S6b | 60.11 (dissolve 6f) | “And those two” | The two Frenchmen again. | Push, FOV 50 |
| S6c | 61.07 | “Well” | The guard thinks, with the lifted tank behind him. | Push, FOV 52→50 |
| S6d | 62.91 | “So he said” | Close-up: the guard makes up his mind. | Push, FOV 46 |
| S6e | 63.52 | “The Americans” | Low hero shot. The guard points at the lifted tank and says the line. | Low. Push, FOV 56 |

**New world kit:**
- Places: French field with farmhouse, art-school room, parade ground, painted backdrop stage, German wall and guns, night woods with the speaker half-track, table map, café, Rhine bank and river, camp with counter, rubber-tank field, radio room, secret folder
- Puppets: five GIs, the painter, the radio operator, the officer, three art students, two Frenchmen, three Germans, the café listener, the waiter

**Sound:** `films/ghost-army/sfx_cues.py` has 94 effects.

---

## Voice

**Nav – Warm, Southern, Storyteller** (`BAOICrHKJseZwwbJTrqi`), an easy American voice for a tall tale that turns out to be mostly true.

- Model `eleven_v4`, two takes. Take 1 is used; its transcript matches the script word for word.
- Music: `eleven_music_v2_5`.
- Credits for both films together (Ghost Army and Hanoi rats): 3,802 (speech 2,722, music 1,080).

---

## Fact sheet (what each line rests on)

Status: **S** = page read or its text searched; **1** = one source only; **N** = search snippet, page not read in full; **K** = my own knowledge, not looked up; **X** = invented or simplified for the film.

| Line | Status | Basis |
|---|---|---|
| In 1944, four soldiers lifted a "tank" in front of two Frenchmen | 1 | Told by one man, Arthur Shilstone of the unit, decades later (Works That Work and others). He gives no exact date; 1944 is our placement. |
| Forty-ton tank | 1 | Shilstone's own words. The dummy weighed about 93 lb (N). |
| The tank was rubber | S | Inflatable dummies. |
| The soldiers were artists; recruited in art schools | S | Many came from New York and Philadelphia art schools. The unit also had engineers, signalmen and infantry-trained men, which the script skips. |
| Eleven hundred men | S | 23rd Headquarters Special Troops, about 1,100. |
| Recorded real tanks | S | 3132 Signal Service Company with Bell Labs engineers. |
| Heard fifteen miles away | S | The usual figure. It is a best case. |
| Tracks drawn with a bulldozer | N | Search results only. |
| Another division's patches; talking in cafés | S | Documented as a standard trick. The café scene is staging. |
| March 1945, two divisions, the Rhine | S | Operation Viersen, posing as the 30th and 79th Divisions. |
| A thousand men look like forty thousand | S | "Some 40 thousand men" (ghostarmy.com). |
| Six hundred rubber tanks and guns | S | More than 600 inflatables, tanks and artillery together. |
| Fake orders on the radio; sound of trucks at night | S | Both documented for Viersen. |
| The German guns opened fire on the balloons | 1 | One account says German artillery damaged only inflatables. |
| Hardly anyone was there to stop them | S | The real divisions "met only disorganized resistance". The line is a little stronger than the source; there was some resistance. |
| Secret for fifty years | S | Declassified in 1996. |
| "The Americans are very strong." | 1 | Shilstone's story again. |
| The binoculars, the listener with the newspaper, the shouting officer | X | Staging. |

**Sources**

- https://en.wikipedia.org/wiki/Ghost_Army
- https://worksthatwork.com/6/ghost-army
- https://ghostarmy.com/bio/f/The_Mission/412/
- https://ghostarmy.org/roster/Arthur-Rudolf-Shilstone/ (search result)
- https://www.smithsonianmag.com/history/when-an-army-of-artists-fooled-hitler-71563360/ (search result)
- https://www.nationalww2museum.org/war/articles/ghost-army-canvas-and-camouflage (returned a 403, search result only)
- https://hackaday.com/2015/12/16/rubber-tanks-and-sonic-trucks-the-ghost-army-of-world-war-ii/ (search result)

---

## Notes

- All sources are secondary. No unit records were read.
- No count of lives saved is given, because none was found with a clear basis.
- The unit received the Congressional Gold Medal in 2022. That is in the description, not in the film.
