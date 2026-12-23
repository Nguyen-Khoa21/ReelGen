# The Smell That Cured Cholera

A 60-second Ink Stickmen short in the Ricks Clips structure (STYLE_GUIDE §10, STYLE_PLAYBOOK §8). It is history-first: every beat is a documented event.

- **Length:** 225 words. That is about 60–62 s after the §10 VO edit, at 3.6 words/s.
- **Setting:** London, 1854–1866.
- **Voice:** Theo – British Documentary (see Voice below).

---

## Plain script (for captions and reading)

> London built the biggest sewer on Earth to get rid of a smell, and cured cholera by accident.
>
> You see, it's the 1850s, and most of the city's sewage pours straight into the Thames. The same Thames that many Londoners drink from.
>
> So when a doctor named John Snow says cholera lives in the water, the experts wave him off. "Disease floats in bad air, Doctor."
>
> Then the summer of 1858 turns blazing hot, and the river starts to cook. First the boatmen gag. Then the newspapers name it the Great Stink. Then the stink rolls straight into the Houses of Parliament.
>
> So the politicians soak their curtains in lime, press handkerchiefs to their faces, and talk about moving Parliament to Oxford. Eighteen days later, they pass the money for a sewer.
>
> The engineer, Joseph Bazalgette, works out how wide every pipe needs to be. Then he doubles it, because he only wants to dig once.
>
> But how does fixing a smell stop a plague? Well, cholera spreads through sewage in drinking water. Bazalgette's tunnels catch the waste before it reaches the river and carry it miles downstream, past the city's taps. They were chasing the stink. They cut off the germ.
>
> And when cholera returns in 1866, it hits one corner of London hardest. The East End. The only part still waiting for its pipes.

---

## ElevenLabs v4 prompt (paste as-is)

```
London built the biggest sewer on Earth... to get rid of a smell. And cured cholera by accident.
You see, it's the 1850s, and most of the city's sewage pours straight into the Thames. The same Thames that many Londoners drink from.
So when a doctor named John Snow says cholera lives in the water, the experts wave him off. [mocking] "Disease floats in bad air, Doctor."
[serious] Then the summer of 1858 turns blazing hot, and the river starts to cook. First the boatmen gag. Then the newspapers name it the Great Stink. Then the stink rolls straight into the Houses of Parliament.
[chuckles] So the politicians soak their curtains in lime, press handkerchiefs to their faces, and talk about moving Parliament to Oxford. Eighteen days later, they pass the money for a sewer.
The engineer, Joseph Bazalgette, works out how wide every pipe needs to be... then he doubles it, because he only wants to dig once.
But how does fixing a smell stop a plague? Well, cholera spreads through sewage in drinking water. Bazalgette's tunnels catch the waste before it reaches the river and carry it miles downstream, past the city's taps. [knowing, satisfied] They were chasing the stink. They cut off the germ.
[ominous] And when cholera returns in 1866, it hits one corner of London hardest. The East End... the only part still waiting for its pipes.
```

---

## Beat map

Times are estimates. Take the real cue times from Scribe once the VO exists (§9.4).

| # | Beat (§10.2) | Words | ≈ Time | Line opens with |
|---|---|---|---|---|
| 1 | Paradox hook | 18 | 0.0–5.0 | "London built the biggest sewer on Earth…" |
| 2 | "You see," context | 26 | 5.0–12.2 | "You see, it's the 1850s…" |
| 3 | Dismissal + quoted mockery | 24 | 12.2–18.9 | "'Disease floats in bad air, Doctor.'" |
| 4 | False failure + escalation triplet | 33 | 18.9–28.1 | "Then the summer of 1858…" |
| 5 | The authority acts, for the wrong reason | 30 | 28.1–36.4 | "So the politicians soak their curtains…" |
| 6 | The turn (the engineer's choice) | 24 | 36.4–43.1 | "Then he doubles it" |
| 7 | Question pivot + mechanism | 46 | 43.1–55.8 | "But how does fixing a smell stop a plague?" |
| 8 | Button (proof by exception) | 24 | 55.8–62.5 | "…the only part still waiting for its pipes." |

---

## Shot ideas

These follow the §7 grammar: one move per shot, each starting 2 frames before its cue word, with frame 0 as the poster.

| # | Cue word | Picture | Camera |
|---|---|---|---|
| 1 | "London" | Poster frame: a cutaway of a London street. Above ground there are top hats and a lamppost. Below is a huge brick tunnel, with a tiny stickman for scale. | Slow pedestal down from the street into the tunnel |
| 2 | "You see" | The Thames. Outflow pipes pour brown water into it, while a water-cart man fills buckets downstream. | Truck along the riverbank |
| 3 | "John Snow" | Snow points at a street water pump. Gentlemen in frock coats sniff the air and smirk (`smug`). Caption card: "Disease floats / in bad air, Doctor." | Static mid shot |
| 4 | "1858" | A dust-preset variant: the sky turns hazy yellow-green and heat shimmer rises off the river (the heat ramp, retinted). | Static wide while the sky changes |
| 5 | "boatmen" / "newspapers" / "Parliament" | Three cuts, each shorter than the last: a boatman gagging over his oar; a newsboy holding up "THE GREAT STINK"; green stink wisps curling through Parliament's Gothic windows. | One short push per shot |
| 6 | "curtains" | MPs with handkerchiefs over their faces while a clerk sloshes a bucket of lime onto the curtains. | Static, comic hold |
| 7 | "Eighteen days" | A bill gets a big wax stamp. | Snap push-in |
| 8 | "Bazalgette" | The engineer stands at a drafting table and draws a pipe circle, then crosses it out and draws one twice the size. | Tilt down onto the drawing |
| 9 | "Well, cholera" | A diagram cross-section: waste flows into the river, then into the drinking-water intake, then into a cup. | Slow pull back |
| 10 | "tunnels catch" | The same diagram, now with the sewer line catching the flow and diverting it far downstream, past the taps. | Truck right, following the flow |
| 11 | "chasing the stink" | Bazalgette and Snow, split screen. Snow's expression goes `content`. | Static |
| 12 | "1866" | A map of London. Everything is clean except the East End, which is tinted dark. Hold, and cut on "pipes". | Push in to the East End, then hold |

**New world kit needed:**
- Victorian brick street and terraced houses
- The Thames with outflow pipes
- Parliament windows
- Water pump
- Brick sewer tunnel
- Drafting table
- London map
- Costumes: top hats, frock coats, newsboy cap

**Reuse from demo/:** puppets, wisps (tint them green for the stink), the preset lerp and the grade chain.

---

## Voice

**Theo – British Documentary.** This is a London story told as straight history, and Theo's measured British read gives the facts authority. A dry delivery also makes the comic beats land harder (the lime-soaked curtains, "They cut off the germ").

- Get the voice ID from `creative_list_voices` before generating (§9.1). The library showed `AElJWPozA0yQRFqsLcYl` in Dec 2026; never type it from memory.
- **Backup:** Oz – Warm Geordie Narrator, if you want a cheekier, working-class tone.
- Generate with `eleven_v4` and `generations_count: 2`. Expect roughly 800 credits per take at this length.

---

## Fact sheet (what each line rests on)

| Line | Basis |
|---|---|
| Sewage into the Thames, which people also drank from | From the late 1840s, cesspits were flushed into the Thames, and several water companies drew drinking water from it. |
| John Snow, cholera in the water | Snow mapped the 1854 Broad Street outbreak to a single pump. The medical establishment held to miasma (bad air) theory. The quoted line is a dramatised summary of that view, not a recorded quote. |
| Summer 1858, the "Great Stink" | A hot summer and a low river; the press coined the name. |
| Lime-soaked curtains, moving to Oxford | Parliament's curtains were treated with chloride of lime. Relocating the Commons or the courts (Oxford, Hampton Court) was discussed. |
| Eighteen days | The bill funding the Metropolitan Board of Works scheme was rushed through in about 18 days (passed August 1858). |
| Bazalgette doubled the pipes | He calculated the pipe sizes, then doubled them to allow for growth. This is widely recorded in accounts of his work. |
| Downstream discharge | Intercepting sewers ran parallel to the river and released waste east of the city, at Beckton and Crossness. |
| 1866 outbreak | The last major London cholera epidemic was concentrated in the East End, where the system was not yet connected. |
| "Cured by accident" | The sewers were justified by miasma theory. They worked because cholera is waterborne, as Snow had argued. |

---

## Checks before VO

- [x] 225 words, inside the 60 s budget of 210–230 (§8.1)
- [x] The first sentence is the paradox, with no greeting
- [x] "You see," comes inside 6 s
- [x] One mocking quote, short enough for 2 caption cards
- [x] The triplet uses concrete specifics: the boatmen, the newspaper name, Parliament
- [x] A question pivot comes before the mechanism, and the mechanism is physical (pipe → river → tap)
- [x] It ends on the payoff (proof by exception), with no moral
- [x] Original telling of documented history, nothing reused from the reference clips
