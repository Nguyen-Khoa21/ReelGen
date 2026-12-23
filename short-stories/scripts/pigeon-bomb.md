# The Man Who Let Pigeons Steer Bombs

A 65-second Ink Stickmen short (STYLE_GUIDE §10, STYLE_PLAYBOOK §8) about Project Pigeon. The events are documented; one quoted line is invented, and the fact sheet marks it.

- **Length:** 242 words, 65.1 s with the end hold; 30 shots.
- **Setting:** Minneapolis and Washington, 1943–1950.
- **Voice:** Nav, folksy Southern (see Voice below).

---

## Plain script (for captions and reading)

> In 1943, this man asked the government to let pigeons steer its bombs. You see, America's own guided bomb was so stuffed with machinery, there was no room left for explosives. So B.F. Skinner, a psychologist, moved into the top floor of a flour mill, buttoned pigeons into little jackets, and paid them in grain to peck at a picture of a ship. The experts had already turned him down. Twice.
>
> "A pigeon? In a bomb?"
>
> But the flour company paid his bills, and the birds got good. One of them pecked ten thousand times in forty-five minutes. So Washington gave him twenty-five thousand dollars, and in 1944, he carried a live pigeon to the capital, and opened the box in front of the nation's top scientists. The bird was perfect. Peck, peck, peck. And the whole room... tried not to laugh.
>
> But how does a pigeon steer a bomb? Well, a lens in the nose throws a picture of the target onto a screen. If the ship slides left, the bird pecks left. That opens a little air valve, and the fins swing the bomb back. And in case one bird got confused, Skinner put in three... and let them vote.
>
> The pigeons did their job. The project was cancelled anyway, and Skinner was left with a loft full of birds nobody needed. Six years later, he showed them that target again. The war was long over. The pigeons hadn't forgotten a thing.

---

## ElevenLabs v4 prompt (paste as-is)

```
In 1943, this man asked the government to let pigeons steer its bombs. You see, America's own guided bomb was so stuffed with machinery, there was no room left for explosives. So B.F. Skinner, a psychologist, moved into the top floor of a flour mill, buttoned pigeons into little jackets, and paid them in grain to peck at a picture of a ship. The experts had already turned him down. Twice.
[mocking] "A pigeon? In a bomb?"
But the flour company paid his bills, and the birds got good. One of them pecked ten thousand times in forty-five minutes. So Washington gave him twenty-five thousand dollars, and in 1944, he carried a live pigeon to the capital, and opened the box in front of the nation's top scientists. The bird was perfect. Peck, peck, peck. And the whole room... [chuckles] tried not to laugh.
[curious] But how does a pigeon steer a bomb? Well, a lens in the nose throws a picture of the target onto a screen. If the ship slides left, the bird pecks left. That opens a little air valve, and the fins swing the bomb back. And in case one bird got confused, Skinner put in three... and let them vote.
[serious] The pigeons did their job. The project was cancelled anyway, and Skinner was left with a loft full of birds nobody needed. Six years later, he showed them that target again. [knowing, satisfied] The war was long over. The pigeons hadn't forgotten a thing.
```

---

## Beat map

Times are real: they come from `films/pigeon-bomb/words.json` after the VO edit.

| # | Beat (§10.2) | Words | Time | Line opens with |
|---|---|---|---|---|
| 1 | Paradox hook | 13 | 0.0–4.3 | "In 1943, this man asked…" |
| 2 | "You see," context | 18 | 4.3–9.3 | "You see, America's own guided…" |
| 3 | The man and the plan | 32 | 9.3–17.5 | "So B.F. Skinner, a psychologist,…" |
| 4 | Dismissal + quoted mockery | 13 | 17.5–21.6 | "The experts had already turned…" |
| 5 | False victory | 51 | 21.6–35.4 | "But the flour company paid…" |
| 6 | The demo, and the laugh | 15 | 35.4–40.0 | "The bird was perfect. Peck,…" |
| 7 | Question pivot + mechanism | 60 | 40.0–54.3 | "But how does a pigeon…" |
| 8 | The loss | 22 | 54.3–59.6 | "The pigeons did their job.…" |
| 9 | Button (the pigeons remember) | 18 | 59.6–65.1 | "Six years later, he showed…" |

---

## Shot table

Cue phrases, times and pictures match the finished film. The camera column is the plan; exact moves are in `films/pigeon-bomb/src/shots_lab.js` and `shots_tech.js`.

| Shot | Start | Cue phrase | Picture | Camera |
|---|---|---|---|---|
| S1a | 0.00 | (frame 0) | Skinner stands before a U.S. Navy bomb with a jacketed pigeon in his arms, two officers behind. | Slow push |
| S1b | 2.56 | “to let pigeons” | Three pigeons ride in a glass bomb nose toward a ship. | Push |
| S2a | 4.32 (dissolve 6f) | “You see” | The guided bomb opened up, stuffed with gears and clocks. | Truck along the body |
| S2b | 7.62 | “there was no room” | A NO ROOM sign; the TNT box will not fit. | Push |
| S3a | 9.33 (dissolve 8f) | “So B.F. Skinner” | The flour mill at dusk, Skinner on the top floor with birds in the windows. | Crane up |
| S3b | 13.22 | “buttoned pigeons” | Skinner holds a bird in its buttoned jacket. | Truck |
| S3c | 15.05 | “and paid them” | A pigeon pecks the ship picture beside a bowl of grain. | Push |
| S4a | 17.47 | “The experts” | The PROJECT PIGEON paper is stamped REJECTED, twice. | Slow push |
| S4b | 19.83 | “A pigeon” | An officer sneers while two scientists laugh. | Low close-up |
| S5a | 21.63 | “But the flour company” | The flour company man hands Skinner a money bag. | Push |
| S5b | 23.22 | “and the birds” | Two birds peck at targets; Skinner stares. | Push |
| S5c | 24.52 | “One of them pecked” | One bird pecks, the counter climbs to 10,000 and the clock to 45. | Push |
| S6a | 27.35 | “So Washington gave” | Skinner and the officer hold a $25,000 government cheque. | Snap push |
| S6b | 29.82 (dissolve 8f) | “and in 1944” | Skinner carries a cloth-covered cage past the Capitol, 1944. | Truck |
| S6c | 32.87 | “and opened the box” | The LIVE BIRD box opens in front of the scientists. | Push |
| S7a | 35.37 | “The bird was perfect” | Close on the bird pecking the ship on the screen. | Close, slow push |
| S7b | 37.79 | “And the whole room” | A row of scientists hold in laughter. | Slow truck |
| S8a | 39.96 (dissolve 8f) | “But how does” | The glass nose with two question marks. | Push |
| S8b | 41.97 | “Well” | Nose in section: the lens throws the ship onto a screen. | Slow pull |
| S8c | 45.42 | “If the ship slides” | The ship slides left and the bird pecks left. | Push on the screen |
| S8d | 47.72 | “That opens” | An air valve opens, arrows show the air. | Insert |
| S8e | 49.04 | “and the fins” | The fins swing and the bomb turns to the ship. | Pull back |
| S9a | 50.70 | “And in case” | One confused bird pecks the wrong side. | Push |
| S9b | 52.24 | “Skinner put in three” | Three birds at three screens; the majority arrow points left. | Slow pull |
| S10a | 54.28 | “The pigeons did” | Three proud birds and a cheering Skinner. | Push |
| S10b | 55.63 | “The project” | The project board is stamped CANCELLED. | Snap push |
| S10c | 57.06 (dissolve 6f) | “and Skinner was left” | Skinner alone in a loft full of birds. | Pull back |
| S11a | 59.64 (dissolve 8f) | “Six years later” | 1950: Skinner shows the birds the same target. | Push |
| S11b | 61.86 | “The war was long over” | A WAR OVER! front page above a dusty bomb. | Slow push |
| S11c | 63.30 | “The pigeons hadn't” | Two birds peck the old target while Skinner watches. | Hold |

**New world kit (planned):**
- Places: flour-mill loft, committee room, demonstration room, idle loft
- Props: stuffed missile, target screen, nose cutaway with lens, screen, valves and fins, three-bird rig
- Puppets: Skinner, the experts, pigeons in jackets

**Sound:** `films/pigeon-bomb/sfx_cues.py` belongs to the film build and is not covered here.

---

## Voice

**Nav** (`BAOICrHKJseZwwbJTrqi`), a folksy Southern voice. It plays an absurd story straight, which helps the "tried not to laugh" beat.

- Model `eleven_v4`, two takes. Take 1 is used; its transcript matches the script word for word.
- Music: `eleven_music_v2_5`, 1940s caper swing at 116 BPM.
- Credits for both films together: 3,729 (speech 2,746, music 983).

---

## Fact sheet (what each line rests on)

Status: **S** = page read or its text searched; **1** = one source only; **N** = search snippet, page not read in full; **K** = my own knowledge, not looked up; **X** = invented or simplified for the film.

| Line | Status | Basis |
|---|---|---|
| 1943, he asked the government | S | The government funded the work in June 1943. Skinner had first proposed it earlier, so 1943 is the successful request. |
| No room left for explosives | S | The "Pelican" missile. The joke that it was stuffed with machinery goes back to Skinner's 1960 paper. |
| Top floor of a flour mill | S | General Mills, Minneapolis, from 1942. |
| Little jackets, paid in grain | S | Birds were held in a sock-like jacket (Scientific American) and pecked for grain. The first jacket tests were in 1940 at the University of Minnesota, before the mill. "Buttoned" is staging. |
| A picture of a ship | X | Ships were one kind of target. The last one used was a feature on the New Jersey coast. |
| Turned down twice | S | Two rejections, linked to Richard Tolman. |
| "A pigeon? In a bomb?" | X | **Invented paraphrase** of the experts' reaction. Nobody is recorded as saying it. |
| The flour company paid | S | General Mills gave $5,000. |
| Ten thousand pecks in forty-five minutes | S | More than 10,000 (Wikipedia, citing Skinner). |
| Twenty-five thousand dollars | S | June 1943, Office of Scientific Research and Development. |
| 1944, a live pigeon, the box opened | S | Skinner showed the system to scientists in Washington. |
| The room tried not to laugh | S | Skinner, quoted in Scientific American: the merriment "was restrained. But it was there." |
| Lens, screen, air valves, fins | S | Pecks jarred valves; an off-center peck let in more air on one side and sent a correcting signal. "Ship slides left, bird pecks left" is a simplification. |
| Three birds that vote | S | Three birds, majority rule. |
| Cancelled anyway | S | October 8, 1944. Wikipedia gives October 1944. |
| A loft full of birds nobody needed | S | Scientific American quotes Skinner on "a loftful of curiously useless equipment" and a few dozen pigeons. |
| Six years later, the birds remembered | N | Skinner, 1960: "even after six years of inactivity a pigeon will immediately and correctly strike a target" (search excerpt of the bfskinner.org quote page; my own fetch of the page did not show the text). A U.S. Army article says birds were also checked in between, at 6 months and 1, 2 and 4 years. |
| The war was long over | OK | Six years after 1944 is 1950. The first recording said "Washington had forgotten all about it", which is wrong (the Navy ran Project Orcon 1948–1953), so the last two sentences were re-recorded. |

**Sources**

- B. F. Skinner, "Pigeons in a Pelican" (1960), DOI 10.1037/h0045345; part 1 PDF on bfskinner.org
- https://en.wikipedia.org/wiki/Project_Pigeon
- https://www.scientificamerican.com/article/pigeons-as-pilots/
- https://www.bfskinner.org/cumulative-record-chapter-49-pigeons-in-a-pelican-quote-3/
- https://www.army.mil/article/111511/its_a_bird_its_a_plane (search excerpt only)
- cyberneticzoo.com page on Project Pigeon
- Schultz-Figueroa chapter, luminosoa.org

---

## Notes

- The appstate.edu copy of Skinner's paper returned a 403 and was not read.
- The last two sentences were re-recorded (143 credits) and spliced in at 61.9 s; see the fact table.
- The project won an Ig Nobel Peace Prize in 2024. It is not used in the film.
