# Why Hanoi's Rats Started Losing Their Tails

A 60-second Ink Stickmen short (STYLE_GUIDE §10, STYLE_PLAYBOOK §8). The events are documented; the staging is ours, and the fact sheet says which is which.

- **Length:** 254 words, 59.7 s with the end hold; 34 shots.
- **Setting:** Hanoi under French rule, 1902.
- **Voice:** Theo, British documentary narrator (see Voice below).

---

## Plain script (for captions and reading)

> In 1902, the city of Hanoi paid for dead rats, and then it started seeing live ones with no tails.
>
> You see, the French ran Hanoi, and they had just built their own neighborhood a modern sewer. And to a rat, a sewer is a private highway: dark, safe, with an exit in every house. Then came word of the plague, and rats carry the fleas that spread it.
>
> So the French hired rat catchers, and sent them down the pipes. In one week, they killed nearly eight thousand rats. By June, it was over twenty thousand in a single day. And still the rats kept coming.
>
> So the government opened the hunt to everybody. One cent a rat. And since nobody wanted a mountain of dead rats in the office, you only had to bring in the tail.
>
> The tails poured in. The plan was working. And then people noticed the rats running around without one.
>
> But why would you let a rat go, once you'd caught it? Well, do the math. A dead rat is worth one cent, once. But cut off the tail and let it go, and it has babies. And every baby comes with a tail.
>
> Some people smuggled in rats from out of town. And when the health inspectors went to the edge of the city... they found the farms. People were breeding rats, for the tails.
>
> The French cancelled the bounty. But to be fair... the city had paid for tails. And tails is what it got.

---

## ElevenLabs v4 prompt (paste as-is)

```
In 1902, the city of Hanoi paid for dead rats, and then it started seeing live ones with no tails.
You see, the French ran Hanoi, and they had just built their own neighborhood a modern sewer. And to a rat, a sewer is a private highway: dark, safe, with an exit in every house. Then came word of the plague, and rats carry the fleas that spread it.
So the French hired rat catchers, and sent them down the pipes. In one week, they killed nearly eight thousand rats. By June, it was over twenty thousand in a single day. [serious] And still the rats kept coming.
So the government opened the hunt to everybody. One cent a rat. And since nobody wanted a mountain of dead rats in the office, you only had to bring in the tail.
The tails poured in. The plan was working. And then people noticed the rats running around without one.
[curious] But why would you let a rat go, once you'd caught it? Well, do the math. A dead rat is worth one cent, once. But cut off the tail and let it go, and it has babies. And every baby comes with a tail.
Some people smuggled in rats from out of town. And when the health inspectors went to the edge of the city... they found the farms. People were breeding rats, for the tails.
The French cancelled the bounty. [knowing, satisfied] But to be fair... the city had paid for tails. And tails is what it got.
```

---

## Beat map

Times are real: they come from `films/hanoi-rats/words.json` after the VO edit.

| # | Beat (§10.2) | Words | Time | Line opens with |
|---|---|---|---|---|
| 1 | Paradox hook | 20 | 0.0–5.5 | "In 1902, the city of…" |
| 2 | "You see," context: the rat highway | 35 | 5.5–14.2 | "You see, the French ran…" |
| 3 | Stakes: plague | 14 | 14.2–17.4 | "Then came word of the…" |
| 4 | First attempt fails | 38 | 17.4–26.8 | "So the French hired rat…" |
| 5 | The clever plan | 32 | 26.8–33.2 | "So the government opened the…" |
| 6 | False victory, then the clue | 18 | 33.2–37.9 | "The tails poured in. The…" |
| 7 | Question pivot + the math | 44 | 37.9–47.3 | "But why would you let…" |
| 8 | The reveal | 32 | 47.3–54.4 | "Some people smuggled in rats…" |
| 9 | Consequence and turn | 15 | 54.4–58.0 | "The French cancelled the bounty.…" |
| 10 | Button | 6 | 58.0–59.7 | "And tails is what it…" |

---

## Shot table

Start times and cameras are taken from `films/hanoi-rats/src/shots.js`. Each shot starts 2 frames before its cue phrase.

| Shot | Start | Cue phrase | Picture | Camera |
|---|---|---|---|---|
| S1a | 0.00 | (frame 0) | A booth: WE BUY DEAD RATS / 1¢ EACH. A man hands over a rat, an official pays. | Push, FOV 52→50 |
| S1b | 2.90 | “and then it started” | Low angle: live rats walk past with a bandage where the tail was. | Low. Push, FOV 50 |
| S2a | 5.40 (dissolve 6f) | “You see” | Two officials stroll past yellow villas. Sign: FRENCH QUARTER. | Push and truck right, FOV 52 |
| S2b | 6.97 | “and they had just” | Cutaway of three houses. Pipes appear under the toilets; sign: NEW SEWER. | Low. Push, FOV 52 |
| S2c | 9.35 | “And to a rat” | Inside the sewer, rats stream along. Sign: RAT HIGHWAY / ALL HOUSES. | Push, FOV 54 |
| S2d | 11.63 | “dark” | The cutaway again: EXIT signs light up and rats pop out of the toilets. | Low. Pull back, FOV 52 |
| S3a | 14.11 | “Then came word” | Two officials read a sheet headed PLAGUE! | Push, FOV 50 |
| S3b | 15.43 | “and rats carry” | A rat; a magnifying glass finds a FLEA on it. | Push, FOV 44 |
| S4a | 17.29 | “So the French hired” | Three rat catchers with clubs and a sack marked RATS. | Low. Push, FOV 54 |
| S4b | 18.79 | “and sent them down” | They wade into the tunnel after the rats. | Low. Push, FOV 54 |
| S4c | 19.94 | “In one week” | Counter ONE WEEK runs to 7,985 as a pile grows. | Push, FOV 52 |
| S4d | 22.56 | “By June” | Counter JUNE 12, 1902 runs to 20,114; the pile fills the room. | Pull back, FOV 52 |
| S4e | 25.16 | “And still the rats” | Rats still pour out of the sewer mouth past a worried official. | Low. Push, FOV 54 |
| S5a | 26.71 | “So the government opened” | Old quarter. Poster: RAT HUNT! / EVERYBODY WELCOME / 1¢ EACH. | Push, FOV 54 |
| S5b | 28.55 | “One cent a rat” | Insert: one dead rat = 1¢. | Push, FOV 44 |
| S5c | 29.61 | “And since nobody” | A mountain of dead rats on the office desk; both officials turn green. | Push, FOV 52 |
| S5d | 31.93 | “you only had to” | Poster: TAILS ONLY. The rat is crossed out, the tail is ticked. | Push, FOV 44 |
| S6a | 33.15 | “The tails poured in” | Tails rain down on the TAILS HERE desk. | Push, FOV 52 |
| S6b | 34.41 | “The plan was working” | Low close-up of two very pleased officials. | Low. Push, FOV 54 |
| S6c | 35.37 | “And then people noticed” | Three people stare at tailless rats running past. | Push, FOV 54 |
| S7a | 37.82 | “But why would you” | A man with scissors and a tailless rat, beside RAT TAILS 1¢ EACH. | Push, FOV 50 |
| S7b | 40.08 | “Well do the math” | Blackboard: DO THE MATH. | Push, FOV 44 |
| S7c | 41.06 | “A dead rat is worth” | Blackboard: ONE DEAD RAT = 1¢, ONCE. | Push, FOV 44 |
| S7d | 43.13 | “But cut off the tail” | The tail comes off with a pop, a coin appears, the rat hops away happy. | Push, FOV 44 |
| S7e | 44.60 | “and it has babies” | The tailless rat with six babies. | Push, FOV 46 |
| S7f | 45.57 | “And every baby” | Blackboard family tree. Every baby earns a coin; TAIL = 1¢ EACH. | Push, FOV 44 |
| S8a | 47.20 | “Some people smuggled” | A man carries rats in two baskets on a shoulder pole. Sign: HANOI 3 KM. | Push, FOV 52 |
| S8b | 49.22 | “And when the health” | Two health inspectors at a bamboo fence marked PRIVATE! | Push, FOV 52 |
| S8c | 51.16 (dissolve 6f) | “they found the farms” | The fence is gone: cages of rats. Sign: RAT FARM. | Pull back, FOV 54 |
| S8d | 52.23 | “People were breeding” | Close-up of a proud farmer holding a bunch of tails. | Push, FOV 48 |
| S9a | 54.29 | “The French cancelled” | The RAT TAILS poster gets stamped CANCELLED. | Push, shake on the hit, FOV 52 |
| S9b | 55.65 | “But to be fair” | Close-up of the official, embarrassed. | Push, FOV 46 |
| S9c | 56.47 | “the city had paid” | The farmer collects his cent at the desk full of tails. | Push, FOV 52 |
| S9d | 57.89 | “And tails is what” | Payoff: a smug tailless rat on a mountain of tails, two officials stuck in it. | Low. Push, FOV 54 |

**New world kit:**
- Places: rat-buying booth, French quarter street with sewer mouth, house-and-sewer cutaway, sewer tunnel, city office (three set-ups), old quarter market, blackboard and insert tables, country road, bamboo fence and rat farm
- Puppets: two French officials, two health inspectors, three rat catchers, five townspeople, the rat farmer, and the rats (with and without tails)

**Sound:** `films/hanoi-rats/sfx_cues.py` has 107 effects.

---

## Voice

**Theo – British Documentary Narrator** (`AElJWPozA0yQRFqsLcYl`), dry and straight-faced, so the absurd part lands without a wink.

- Model `eleven_v4`, two takes. Take 1 is used; its transcript matches the script word for word.
- Music: `eleven_music_v2_5`.
- Credits for both films together (Ghost Army and Hanoi rats): 3,802 (speech 2,722, music 1,080).

---

## Fact sheet (what each line rests on)

Status: **S** = page read or its text searched; **1** = one source only; **N** = search snippet, page not read in full; **K** = my own knowledge, not looked up; **X** = invented or simplified for the film.

| Line | Status | Basis |
|---|---|---|
| 1902, Hanoi paid for dead rats | S | The public bounty came after the paid rat catchers, in 1902. |
| Live rats with no tails | S | Reported in Wikipedia and in summaries of Michael Vann's article. |
| The French had built their neighborhood a modern sewer | S | 15 to 19 km of sewers by 1902, mostly in the French quarter. |
| A private highway with an exit in every house | S | The rats did come up through the pipes. "Highway" and "every house" are our image. |
| Word of the plague; fleas on rats spread it | S | The plague fear is documented; the flea link is standard medicine (K). |
| Rat catchers sent down the pipes | S | From April 1902. |
| Nearly eight thousand in one week | S | 7,985, April 26 to May 1. |
| Over twenty thousand in a single day | S | 20,114 on June 12. Wikipedia gives 20,112 on June 21; the sign in the film uses June 12. |
| One cent a rat, tails only | S | One cent per tail. |
| Nobody wanted a mountain of dead rats in the office | S | The reason usually given for asking only for tails. The mountain on the desk is staging. |
| Cut off the tail, let it go to breed | S | The usual explanation for the tailless rats. |
| Six babies, the family tree | X | Illustration, not a figure from a source. |
| Rats smuggled in from out of town | S | Wikipedia: "reportedly". |
| Health inspectors found the rat farms | 1 | Michael Vann notes that this rests on a municipal report of 1930–31, with no exact dates or places. |
| The bounty was cancelled | S | Documented. The CANCELLED stamp is staging. |

**Sources**

- https://en.wikipedia.org/wiki/Great_Hanoi_Rat_Massacre
- https://chaohanoi.com/2020/02/06/the-great-hanoi-rat-hunt-in-colonial-vietnam/
- https://scienceblog.com/sewer-crews-in-french-colonial-hanoi-killed-20114-rats-on-12-june-1902-alone-so-the-city-paid-a-bounty-per-tail-and-an-official-later-found-villagers-breeding-rats-outside-town-to-cash-in/
- https://www.researchgate.net/publication/236770872_Of_Rats_Rice_and_Race_The_Great_Hanoi_Rat_Massacre_an_Episode_in_French_Colonial_History (search result)
- https://www.weirdsciencehistory.com/articles/the-rat-tail-bounty-that-turned-hanoi-into-a-rat-farm (search result)

---

## Notes

- All sources are secondary. Vann's article itself was not read in full.
- The catchers' pay rose from 1 to 2 cents, and to 4 by 1904. The script leaves this out.
- The plague did reach Hanoi: 159 cases and 110 deaths in 1903. That is in the description, not in the film, so the ending stays light.
