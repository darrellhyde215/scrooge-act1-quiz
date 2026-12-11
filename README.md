# Scrooge & Marley: Act I

A single-file browser study game for an English unit on *A Christmas Carol: Scrooge and
Marley*, Act I — the counting house, Marley's ghost, and the Ghost of Christmas Past —
plus the unit's vocabulary and drama terms.

Open `index.html` in any browser. No install, no network, no build step.

- **Pick your content** — study one part or all of them. The choice is remembered on
  the device, and a URL hash preselects a deck (`index.html#past`).
- **Play** — 53 questions, multiple choice and true/false. Points, streak bonus, a
  second pass over whatever was missed, and a per-deck score breakdown when more than
  one is picked.
- **Study guide** — every character, event, word and term on one scrollable page.
- Keyboard: `1`–`9` to pick, `Enter` to check / advance. Light + dark theme.

The five decks:

| id | deck | what it drills |
| --- | --- | --- |
| `counting` | Counting House | Marley's opening aside, Fred, Cratchit, the thin and portly men, the walk home |
| `marley` | Marley's Ghost | the door knocker, the chains, and the warning |
| `past` | Christmas Past | boyhood, Fan, Fezziwig, and the fiancée |
| `vocab` | Vocabulary | morose, meager, dismal, benevolence, implore, destitute and the rest |
| `drama` | Drama Terms | tragedy, comedy, script, act, scene, monologue, soliloquy, aside, foil |

## Where the answers come from

Scored answers follow the class study set word for word, because that is what the quiz
will follow. Wrong answers in the set that were plainly from another set (drama-term
definitions offered as answers to plot questions) or jokes were replaced with believable
ones, so the right answer has to be known rather than spotted.

The drama-term definitions appeared in the set only as wrong answers, without their
terms. The terms they are paired with here are the standard ones; the study guide says
so under **Worth knowing**.

## Adding questions later

Everything lives in `index.html`, in the `DECKS` array near the bottom. One entry per
deck: `id` (also the URL hash), `chip` (picker label), `title`, `bank`, `study`.
Adding a scene means appending another deck — no logic changes.

- `bank` — the questions. `n` is the source (`set`, `vocab`, `drama`), and `type` is one of:
  - `mc` — `opts: [...]`, `a: <index of the right one>`
  - `tf` — `a: true | false`
  - `multi` — `opts: [...]`, `a: [indexes of every right one]` (all must be picked)
  - `type` — `accept: ["answer"]`, optional `hint`; matching ignores case and punctuation
  - `spot` — `tokens: [...]`, `a: [indexes]`; the tokens render as clickable chips
- `study` — `[{h: "heading", items: [[term, definition, [optional tags]]]}]`

## Tests

Two passes, and both should be run after any change to the banks:

```
node .work/check-banks.js
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --disable-gpu --allow-file-access-from-files --virtual-time-budget=25000 \
  --dump-dom "file://$PWD/test/drive.html"
```

The first checks the banks without a browser: answer keys in range, no duplicate
prompts, every accepted type-in actually grading as correct. The second drives the real
UI — it plays every question, deliberately missing one to prove wrong answers are
caught, and checks the picker, the study guide and the retry pass. Any line starting
with `FAIL` is a real failure.
