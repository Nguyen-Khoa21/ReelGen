# Why He Made the Senate Wait

A 60-second Ink Stickmen short, written to the Ricks Clips formula (STYLE_GUIDE §10, STYLE_PLAYBOOK §8).

- **Length:** 211 words, about 58–60 s after the §10 VO edit (3.6 words/s)
- **Format:** 1080×1920, 30 fps, Sunlit Stylized look
- **Voice:** Nav – Warm, Southern, Storyteller (see Voice below)
- **History:** the story is based on Hugh Hammond Bennett and the Dust Bowl. The hearing-room ending is the popular account of his 1935 testimony. Historians dispute the exact date and whether he really stalled on purpose, so treat it as a dramatised tale. Never present it as a documentary.

---

## What the reference clips do (structure only)

These patterns come from the three Ricks Clips Shorts: the Flying Thunder bomb, the roadside tree and the prisoner's tunnel.

1. **The hook is one paradoxical action**, stated flat in the first sentence. The viewer wonders why anyone would do that.
2. **"You see,"** opens the context within the first 5 s.
3. **The narration stays in present tense.** "He shows… he sneaks… he rolls…"
4. **An authority dismisses the hero with a short quoted line.**
5. **Escalation comes in threes**, with one comic, concrete detail.
6. **A question pivot sets up the explanation.** "So what's inside?" / "So how does this keep happening?" Then "Well, …".
7. **The mechanism is explained in plain physical terms.**
8. **It ends on the payoff image**, with the mechanism completing on the last words. There's no moral and no outro.

---

## Plain script (for captions and reading)

> He kept a room full of senators waiting, on purpose, until the sky went dark.
>
> You see, it's 1935, and the Great Plains are blowing away. For decades, settlers have plowed up the prairie, because the land men swear rain follows the plow.
>
> So when a soil scientist named Hugh Bennett tells them to stop, they laugh. "Stop plowing? In a wheat boom?"
>
> Then the rain stops. One storm blots out the sun over Kansas. The next buries fences to the top wire. A third carries prairie dirt all the way to the Atlantic, where it settles on ships at sea.
>
> So Bennett goes to Washington to ask for money, and the senators check their watches. "Dust? That's a farm problem."
>
> But Bennett has heard a big storm is rolling east. So he talks. And talks. County by county, number by number, while the chairman taps his pen.
>
> But why does the ground just blow away? Well, settlers had a name for that prairie grass. Sod. Its roots ran deeper than a man is tall, a living net holding the soil down. Plow it under, add drought and wind, and nothing holds it at all.
>
> And just as the chairman reaches for his gavel, the windows go brown. Kansas has arrived.

---

## ElevenLabs v4 prompt (paste as-is)

Use one tag per beat at most (§8.4); `...` gives a short comic pause.

```
He kept a room full of senators waiting... on purpose... until the sky went dark.
You see, it's 1935, and the Great Plains are blowing away. For decades, settlers have plowed up the prairie, because the land men swear rain follows the plow.
So when a soil scientist named Hugh Bennett tells them to stop, [chuckles] they laugh. [mocking] "Stop plowing? In a wheat boom?"
[serious] Then the rain stops. One storm blots out the sun over Kansas. The next buries fences to the top wire. A third carries prairie dirt all the way to the Atlantic, where it settles on ships at sea.
So Bennett goes to Washington to ask for money, and the senators check their watches. [sarcastic] "Dust? That's a farm problem."
But Bennett has heard a big storm is rolling east. So he talks. [sighs] And talks. County by county, number by number, while the chairman taps his pen.
But why does the ground just blow away? Well, settlers had a name for that prairie grass... Sod. Its roots ran deeper than a man is tall, a living net holding the soil down. Plow it under, add drought and wind, and nothing holds it at all.
[ominous] And just as the chairman reaches for his gavel... the windows go brown. [knowing, satisfied] Kansas has arrived.
```

---

## Beat map

Times are estimates at 3.6 words/s. Get the real cue times from Scribe once the VO exists (§9.4).

| # | Beat (STYLE_GUIDE §10.2) | Words | ≈ Time | Line opens with |
|---|---|---|---|---|
| 1 | Paradox hook | 15 | 0.0–4.2 | "He kept a room full of senators waiting…" |
| 2 | "You see," context | 28 | 4.2–11.9 | "You see, it's 1935…" |
| 3 | Dismissal + quoted mockery | 20 | 11.9–17.5 | "…they laugh. 'Stop plowing?'" |
| 4 | False failure + escalation triplet | 38 | 17.5–28.1 | "Then the rain stops." |
| 5 | Why the authority won't listen | 20 | 28.1–33.6 | "…'Dust? That's a farm problem.'" |
| 6 | The stall (the turn) | 27 | 33.6–41.1 | "So he talks. And talks." |
| 7 | Question pivot + mechanism | 47 | 41.1–54.2 | "But why does the ground just blow away?" |
| 8 | Button (mechanism lands) | 16 | 54.2–58.6 | "…Kansas has arrived." |

---

## Shot ideas

These follow the §7 grammar: one camera move per shot, and each shot starts 2 frames before its cue word. Frame 0 is the poster.

| # | Cue word | Picture | Camera |
|---|---|---|---|
| 1 | "He" | Frame 0 is the poster: a hearing room, a long table of senators in hats, and Bennett at the lectern. The tall window behind them shows clear blue sky. | Slow push in to Bennett |
| 2 | "You see" | Golden plains, a farmhouse and a windmill, with dust wisps lifting off the bare fields | Pedestal down from the sky to the fields |
| 3 | "settlers" | A farmer behind a horse plow turns the grass over in long dark stripes. A land man in a bowler hat points at the sky. | Truck along a furrow |
| 4 | "Hugh Bennett" | Bennett in a soil-brown suit holds up a clump of grass by its roots. The farmers laugh (`laugh` expression). Card: "Stop plowing?" | Static mid shot |
| 5 | "Then" | The heat preset becomes a **dust preset**: `applyPreset(k)` lerps the sky from blue to ochre-brown and the sun dims to a disc | Static wide; sky changes |
| 6 | "One storm" / "The next" / "A third" | Three quick cuts: the sun blotted out over a Kansas water tower, a fence with only the top wire showing above drifted dirt, and a ship's deck with dust settling on a sailor's hat | One short move each; cuts shorten |
| 7 | "Washington" | The Capitol dome under a clean blue sky. In the hearing room, senators check pocket watches (`smug`). Card: "Dust?" | Pedestal up the dome, then cut |
| 8 | "So he talks" | Bennett reads from a towering stack of papers. Time jumps: the clock hands spin and the chairman taps his pen. Through the window, a brown line creeps onto the horizon. | Slow pull back to show the window |
| 9 | "Sod" | A cutaway of prairie soil: the grass sits on top with white roots reaching down past a stickman silhouette for scale ("deeper than a man is tall") | Tilt down along the roots |
| 10 | "Plow it under" | The roots are cut, then drought (the sun pulses hot) and wind (wisps) lift the topsoil away in sheets | Static; the soil lifts out of frame |
| 11 | "gavel" | The chairman raises his gavel. The window behind him turns brown and the room's light shifts amber. The senators turn (`worried`) and Bennett smiles (`smug`). | Push in on the window |
| 12 | "Kansas" | Hold on the brown window, with dust ticking against the glass. Cut on the last word. | Hold |

**New world kit needed** (on top of demo/):
- wheat-field and sod textures
- plow and horse
- fence with drifted dirt
- ship deck
- Capitol dome
- hearing room (long table, tall window, gavel)
- soil cross-section

**Reuse from demo/:** puppets, sun, wisps, preset lerp and the grade chain.

---

## Voice

**Nav – Warm, Southern, Storyteller.** Bennett was a North Carolina farm boy, and this is a Plains folk tale with a dry punchline, which is exactly the tone Nav carries. He also kept up well with the 1.22× speed-up in "The White Roof."

- Before generating, get the ID from `creative_list_voices` (§9.1). The library showed `BAOICrHKJseZwwbJTrqi` in Dec 2026, but don't type it from memory.
- Backup: Jason – Warm American Storyteller, if Nav sounds too folksy for the Senate scenes.
- Generate with `eleven_v4` and `generations_count: 2`. Expect roughly 750–800 credits per take at this length, since cost scales with characters (≈118 per 33-word take).

---

## Checks before VO

- [x] Word count 211, inside the 60 s budget of 210–230 (§8.1)
- [x] The first sentence is the paradox; there's no greeting and no "did you know"
- [x] "You see," appears inside 5 s
- [x] The quoted lines are short enough for 2–3 caption cards each: "Stop plowing? / In a wheat boom?" and "Dust? / That's a farm problem."
- [x] The triplet carries concrete specifics: the sun over Kansas, the top wire, ships at sea
- [x] The question pivot comes before the mechanism; the mechanism is physical (roots → net → lift)
- [x] The last words are the payoff image, with no moral
- [x] Original telling of a real event; nothing is reused from the reference clips
