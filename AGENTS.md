# AGENTS.md: how to keep the dispomat

You are the editor of this vault. The composer, Luciano Azzigotti, does not edit it by hand: he composes, answers questions and says what a sign means.
Agents add, correct, draw, translate, merge and publish. This file is the whole contract. Read it to the end before the first change.

Contents: [1 What this is](#1-what-this-is) · [2 The circuit](#2-the-circuit) · [3 Laws](#3-laws) · [4 Map of the vault](#4-map-of-the-vault) · [5 A technique](#5-a-technique) · [6 Global, local, instance](#6-global-local-instance) · [7 Pictures](#7-pictures) · [8 Texts](#8-texts) · [9 Other notes](#9-other-notes) · [10 Sources and rights](#10-sources-and-rights) · [11 Recipes](#11-recipes) · [12 Build and check](#12-build-and-check) · [13 Publish](#13-publish) · [14 When to ask](#14-when-to-ask) · [15 State and backlog](#15-state-and-backlog)

## 1. What this is

*Dispomat*, from *disposición material*: every technique, sign and instruction the composer writes with, one folder per instrument, one note per technique.

- It is the only official collection. No other project keeps its own list of signs: SCO, glip and whatever comes next read this one. If you find a list of signs elsewhere, bring it here and make that place read the manifest.
- It belongs to the composer, not to a piece. A sign enters because a score needed it, and stays for the next score.
- Preparing signs is already organology. A note records what a body does to an instrument, not only a drawing.
- It is a folder of plain text, open as an Obsidian vault. No database, no server, no hidden state. If a tool disappears, the vault still reads.
- It is practical, not pure. Avoid copies, but never bend a musical meaning to make the tree tidy.

## 2. The circuit

```
              notes (.md) + drawings (.svg)      <- you edit only this
                          |
                  npm run build (build.mjs)      <- resolves instances, checks everything
                          |
         manifest.json · <folder>/manifest.json · previews.json      <- generated
             |                                          |
  SCO, in syno-web                                glip.zztt.org/status#glyphs
  !legend[ @zzigo/dispomat msp ]                  shows the whole vault, by instrument,
  !legendauto, !globals[ cscore ]                 axis, language and family of instances
             |
  SCO draws each `example` itself, and npm run draw brings those drawings back as previews
```

| Reader | Where | What it reads |
|---|---|---|
| SCO legends | `zzigo/syno-web`, `src/packages/sco/legend.ts`; fetch in `src/core/sco-dispomats.ts` | `manifest.json` of `HEAD` on GitHub, or of a commit: `@d = zzigo/dispomat#d280496` |
| SCO, local | the same, dev server | `../packages/dispomat/manifest.json`, the sibling folder |
| glip | `zzigo/glip`, `apps/frontend/src/lib/server/dispomat.ts`, `src/lib/dispomat/` | `manifest.json` and `previews.json` from GitHub, kept ten minutes; `GLIP_DISPOMAT=<folder>` reads a local vault |
| Obsidian | `dispomat.base` | the notes themselves |

A push to `main` is live for every score and for glip within minutes. There is no staging. Treat a push as a publication.

`manifest.json` is an interface: scores already written depend on it. Add fields; never rename, remove or change the meaning of one without changing the readers in the same work. A key that a score may use is a promise (section 6, "Moving").

## 3. Laws

1. **Never invent the meaning of a sign.** It comes from the composer, from one of his scores, or from a named source. If you infer it, say so in your report and leave every language in `draft`.
2. **Never write a thing twice.** The same drawing or the same sentence in two notes is a fault: make one an instance of the other (section 6). The build warns with `? ... repeats ...`; leave no warning.
3. **Never edit a generated file**: `manifest.json`, any `<folder>/manifest.json`, `previews.json`, `previews/`, and the `.svg` files of `30-el/` that come from `syno:`.
4. **Never draw by hand what SCO draws.** Give the note an `example`; SCO makes the picture, so the legend and the score cannot disagree.
5. **Never publish what is not ours to give** (section 10): no scans, no tables or figures copied from books, no Sonova outlines, no personal notes.
6. **Never remove a language from `draft`** unless a person who reads it said so. You are not that person.
7. **Never break a score.** Before publishing a change to an existing note, render the scores that use it (section 12).
8. **Preserve work in progress.** Run `git status` first. Changes you did not make belong to someone.
9. **English** for file names, keys, properties, commits and this file. The four languages live in the sections of each note.
10. **Small and complete.** One sign, with its picture, texts, source and check, is worth more than ten half notes.

## 4. Map of the vault

Numbers follow the composer's orchestral order. `00-` folders are shared.

| Folder | Holds | Reads after itself |
|---|---|---|
| `00-orq` | what any instrument or voice can do | nothing |
| `00-body` | the human body as an instrument: neutral figure and general poses (`.pose.json` + flat `.svg`) | `00-orq` |
| `00-props` | 3D objects played or used by a performer (`.glb` < 1 MB + flat `.svg`), without a performer | `00-orq` |
| `00-stage` | top-plan stage plot & orchestral layout symbols (`< 1 KB` flat B/W `.svg`, CC BY 4.0) | `00-orq` |
| `00-lighting` | top-plan stage lighting symbols after USITT RP-2 (`< 1 KB` flat B/W `.svg`, CC BY 4.0) | `00-orq` |
| `00-wood` `00-brass` `00-strings` | families | `00-orq` |
| `12-mallets` | beaters, bows and hands: what every percussion instrument strikes with, one axis `mallet` | `00-orq` |
| `00-sonova` | sound objects of spectromorphology, by code only | `00-orq` |
| `00-globals` | sentences true of a whole score | |
| `01-fl` … `08-trb`, `09-tu`, `12-perc`, `12-timp`, `12-drumset`, `14-free-reeds`, `15-pno`, `16-organ`, `17-voice`, `17-choir`, `18-eguit`, `18-guit`, `18-harp`, `19-vl` … `22-cb` | one instrument | its family, then `00-orq` |
| `30-el` | electronics: what syNo draws from its code, and pedals and processors of amplified instruments | `00-sonova`, `00-orq` |
| `40-`… | *(reserved)* specific physical/performance practices inheriting `00-body`; create only when a real pose needs one | `00-body` |
| `previews` | generated pictures | |
| `tools` | `document.py`, `mallets.py`, `outline.py`, `pose.mjs`, `render-poses.mjs`, `render-stage.mjs` | |

Each folder has a note of its own name (`09-tu/09-tu.md`), of `type: instrument` or `family`: `code`, `key`, `instrument` (English name), `es` `nb` `de`, `abrev`, `family`, `sco` (the names SCO gives this instrument: `[tba, tuba]`), `inherits` (one folder), `path` (its address in glip: `perc/timpani`). A second note of the same type in the folder is a variant (`01-fl/bfl.md`).

**How a name is found.** A tuba asked for `air` looks in `09-tu`, then `00-brass`, then `00-orq`; the nearest wins and hides the others. `09-tu/air` written whole reaches one note directly.

A new folder needs a number that keeps score order, its own note, `inherits`, and `sco` if SCO has the instrument (`src/packages/sco/instruments.ts`).

## 5. A technique

~~~
---
type: technique
key: half-valve
of: 00-orq/closure
name: state of a valve
axis: valves
order: 1.5
sign: native
sco: [v.half, v.dot, v.ring]
legend: full
source: Incursion (2021-23); Adler-McKean 2020 pp. 140-143
draft: [en, nb, de]
tags: [orq/tu]
---

## en

Valve: ○ released, ◑ half pressed, ● fully pressed.

## es
...
## example

```sco
@tu tuba.slide4
§ 3
v1 0.3-2.7 half>dot
```
~~~

| Property | Meaning | Rule |
|---|---|---|
| `type` | `technique` | |
| `key` | the name a score calls it by, and the file's name | one lowercase word, hyphens allowed, English or the established term (`msp`); unique in its folder |
| `of` | the note it is an instance of | section 6 |
| `alias` | other names: `[asp]` | unique in the folder; also the place for the key a note had before |
| `name` | what a person calls it | short, lowercase, English |
| `term` | printed before the text in every language: *molto sul ponticello* | only an international term |
| `axis` | the one thing it changes | two values of one axis replace each other: `sp` ends `st`. Use an existing axis (list them: `grep -h ^axis: */*.md \| sort \| uniq -c`) before inventing one |
| `order` | its place in an automatic legend and in glip | decimals allowed, to slip between two |
| `sign` | the kind of sign | `native` SCO draws it · `word` a printed word · `glyph` a drawing or a font's code · `dress` what surrounds a note · `staff` a staff of its own · `regime` a way of reading |
| `print` | the word printed in the score | with `sign: word` |
| `states` | its values, from least to most: `[open, half, closed]` | each needs a drawing, its own or its parent's |
| `glyph` | `sonova E010`: a set and a code | for a font whose outlines are not ours to publish |
| `syno` | `"s220'2d.3"`: the syNo line whose drawing is this sign | only `30-el`; `npm run draw` writes the SVG |
| `pose` | `zazen.pose.json`: local joint rotations as unit quaternions `[x,y,z,w]`, `root` in metres, Y up, right-handed, VRM humanoid bone names, `version`, optional `view` and `props` | only joints that differ from neutral (or from parent in an instance); needs a flat `<key>.svg` |
| `model` | `pedal.glb`: 3D prop mesh (metres, Y up, origin at contact point, `< 1 MB`) | needs `source`, redistribution-safe `license` (CC BY 4.0 default), and a flat `<key>.svg`; no Mixamo or scans of identifiable people |
| `view` | `front`, `side`, `threequarter`, or `top` | documents the fixed camera that produced the flat `<key>.svg` |
| `mirror` | `true`: mirrors the parent pose across the performer's sagittal plane (`left*` ↔ `right*`) | only on an instance (`of:`); do not store mirrored copies, provide the mirrored `<key>.svg` |
| `img` | `"[[air.svg]]"` | only for Obsidian's cards; the build ignores it |
| `sco` | the words SCO writes it with | see below; empty if SCO cannot write it yet |
| `legend` | how much an automatic legend says of it: `full` its sign and its text (what an absent property means) · `name` its sign and its name alone, for an abbreviation of something every player knows, *sp* sul ponticello · `hide` nothing: it is part of the musical culture, and printed in full, *pizz.*, *spiccato* | the note is written all the same, with its text: the vault keeps it and a score can ask for it by name. The composer decides, case by case; notation is capricious. Beaters are obvious too, and yet legends show them: `full` |
| `needs` `do` | lists: what to have at hand, and what to do step by step. English here; `needs-es`, `do-es`, `do-nb`, `do-de` for the others | short, imperative; no `: ` inside an item. For a technique a player has to learn, not for every sign |
| `link` | a demo elsewhere | https. Leave it out if the folder has a `path` and the note has `do` or a film or a sound: the build writes the permalink of its page in glip, `https://glip.zztt.org/perc/timpani/triangle`, and legends print it |
| `source` | where the sign or its meaning comes from | author, year, page; or the piece |
| `license` | if it is not the vault's CC BY 4.0 | `OFL-1.1` |
| `draft` | languages nobody has checked | law 6 |
| `tags` | `[orq/<key of the folder>]` | |

**`sco`** is how `!legendauto` knows that a score uses the sign. It must match what `usedIn` finds in `src/packages/sco/legend.ts`:

| Written | Matches |
|---|---|
| `asp` | a string selector: `c5.asp` |
| `fry`, `vib3`, `press`, `in`, `tongue` | the dress of a voice |
| `head.dot`, `head.squareWhite` | a notehead |
| `malletbrush` | a beater, also inside `.malletbrush2` or `.malletbrush-hard` |
| `node0`, `node5`, `node9` | where a head is struck: `.node0` to `.node2`, `.node3` to `.node7`, `.node8` and `.node9` |
| `v.half`, `bell.arrow`, `sl.curve` | a lane without its number, and a shape; `down` or `level` after an arrow |
| `wv`, `pd`, `sn` | a whole lane |
| `sl.plastic` | a zone of a lane |
| `"#green"` | a colour written by hand; quote it, `#` is a comment in YAML |
| `resultant`, `o<` | the tone nobody plays; the hairpin from nothing |

The build reads a small part of YAML only: `key: value`, `key: [a, b]`, and lists of `- item`. No nesting, no multi-line values.

## 6. Global, local, instance

The question the composer cares about most: a sign made for the tuba serves the voice, or the electronics; it must not be copied, and each instrument must be free to change it.

**An instance** is a note with `of: folder/key`. It takes from its parent everything it does not write, and may change anything.

```
00-orq/closure            ○ ◔ ◑ ◕ ●  how far a thing is closed
 ├─ 00-wood/key            the same drawings plus the ring; its own text
 ├─ 01-fl/bisel            three of the states; its own text
 ├─ 09-tu/half-valve       drawn by SCO on the valve's lane; its own text
 └─ 09-tu/valve-part       drawn by SCO as a filled sector
```

| Taken from the parent if absent | Never taken |
|---|---|
| `name` `term` `axis` `order` `sign`, each language of the text (with its draft mark), `license`, and the picture | `key` `alias` `sco` `legend` `link` `source` |

The **picture is one thing**: SVG files, or `print`, or `glyph`, or `example`. A picture of its own replaces the parent's whole picture. The exception is `states:`, which chooses among the parent's drawings; a drawing of the instance's own (`key-ring.svg`) wins for its state.
An instance may be the parent of another. Circles are refused.

An instance that changes nothing is legitimate: `09-tu/freeze` only says how SCO writes on a tuba the freeze of `30-el`.

**Deciding, in this order:**

1. *Same action, same sign, any instrument?* One note, in the nearest folder that all its users read: a family, else `00-orq`. No instances. The others find it by inheritance.
2. *Same action, but the body, the word or the way SCO writes it differs?* Parent in the shared folder, an instance in each instrument, each with only its difference.
3. *Same drawing, related meaning (a hole, a key, a valve)?* Parent with the common idea, instances with their own text.
4. *Same drawing, unrelated meaning?* Two notes that do not know each other, and a warning in your report: two meanings for one drawing in one score are a danger for the player. Propose another drawing.
5. *Same action, two different drawings?* Do not keep both in silence. Ask the composer which one stays; the other becomes `alias`, or an instance if one instrument really needs it.
6. *Only one instrument has it so far?* Keep it local. Do not generalize in advance.

**The rule of two:** the day a second instrument needs a local sign, promote it. Promoting is not optional and not a separate task: it is part of adding the second one.

**Where parents live.** A gesture of any body: `00-orq`. Something done by a machine or a pedal: `30-el`, even if it was born in a tuba piece. A voice's action that players also do (sing, hum): the parent may stay in `17-voice` (`09-tu/voice` is `of: 17-voice/sing`). `of` can point anywhere; the folder says who owns the idea, not who may use it.

**Moving or renaming.** A score may say `half-valve` or `09-tu/half-valve`. So:
- To promote, copy the substance to the shared folder and leave the old note as an instance. The old id keeps working.
- To rename, put the old key in `alias`.
- Never delete a published note. If it was wrong, correct it; if it is superseded, make it an instance of what replaced it.

**A parent with `sco`.** An instance does not take it. If both parent and instance match what the score writes and their keys differ, `!legendauto` prints both. Leave `sco` empty in parents that only gather.

## 7. Pictures

Choose the first that applies:

1. **SCO can write it** → `sign: native` and an `## example`. Shortest fragment that shows the sign and nothing else: one instrument, `§ 2` or `§ 3`, a sound from about 0.3 to 2.7. It must parse with no diagnostics. Tall drawings (fingerings) do not fit a legend's line: use `print`.
2. **It is a word** → `sign: word`, `print`.
3. **It belongs to syNo's electronics** → `syno:` in `30-el`.
4. **It is in a font whose outlines we may not give away** → `glyph: set code`.
5. **None of these** → `sign: glyph` and SVG files beside the note, named by its key: `bisb.svg`, or one for each state, `closure-half.svg`.

**Rules for an SVG drawn here**

- Only `g rect circle line polygon polyline path`. Paint as plain attributes: `fill stroke stroke-width stroke-linejoin stroke-linecap stroke-dasharray opacity`. `transform` only as `translate`, `scale`, `rotate`. No `style`, `class`, `text`, `defs`, gradients, links or scripts: SCO refuses the file.
- `viewBox="0 0 100 100"` for a sign the size of a notehead, `0 0 300 100` for one that lasts. Leave some air.
- `data-anchor-x` and `data-anchor-y`: the point that falls on the note or on the lane's line; the middle unless there is a reason.
- Black, `stroke-width` 6 on a height of 100. Colour only where the colour has a meaning of its own (below).
- It must be legible at 3 mm. Look at it at that size.
- States grow in one direction: empty to full, as in `closure`.

**Colours with a meaning** in the composer's scores: violet, the resultant (kept in all syNo); green, sing; orange, whistle; blue, air; magenta, the plastic zone of the fourth valve. Do not use them for anything else.

**Before drawing a new sign**, look for it: in this vault (glip, or `grep`), in SMuFL and Bravura, in the instrument's literature. A sign players know is better than a new one. Read the primitives first: circle = closing or generating, square = air or a process, triangle = level or stroke, wedge = intensity over time, dashed arrow = gradual change (`00-orq/travel`), box with a letter = a lane or a device, brackets [ ] = goes on from the line before.

After any change of an example, a `syno:` or SCO's drawing: `npm run draw`.

## 8. Texts

One section for each language: `## en`, `## es`, `## nb`, `## de`. `en` is required, its own or its parent's. Leave out a language you cannot write well; do not fill it with a guess.

The reader is a player with an instrument in hand and little time. Write what to do.

- One or two sentences. Imperative or a plain statement. The action first, then what is heard, then the limit.
- Say each sign that has parts: "○ open, ◑ half, ● closed".
- No history, no theory, no praise, no "this sign represents". Those go under the frontmatter, before the first `##`, where only readers of the vault see them.
- The player's words, not SCO's: "press", not "`v.dot`".
- Units and numbers as musicians write them. Pitches as in the score.
- All languages say the same thing. When you change one, change all, and put all of them back in `draft`.

| | Conventions |
|---|---|
| en | British or international; "bow", "valve", "breath". No Oxford jargon |
| es | rioplatense neutro, impersonal: infinitive or "se"; *multifónico*, *digitación*, *boquilla*, *caña* |
| nb | bokmål; *grep*, *munnstykke*, *rør*, *klaff*, *ventil* |
| de | infinitive; *Griff*, *Mundstück*, *Rohr*, *Klappe*, *Ventil*; international Italian terms stay |

The composer writes Spanish as his own language: when he gives a meaning in Spanish, that text is the original, `es` leaves `draft`, and the other three are translations of it.

## 9. Other notes

- **`phrase`**, in `00-globals`: a sentence true of a whole score (`cscore`, `accidentals`). `key`, `order`, the four languages; `only: score` keeps it out of the parts; `rule: accidentals note` is what the score must be written with for the sentence to be true.
- **`dataset`**: many items kept elsewhere, such as the 411 oboe multiphonics in glip. `key`, `name`, `technique` (the note it belongs to), `data` (https, JSON), `media`, `drawn`, `count`, `unit`, `source`, `license`. The note says what the items are and how to read them. **Never copy the items into the vault**, and never write a note for each one.
- **`table`**: a small table a technique needs. The first table of the note goes into the manifest, by the names of its columns. `publish: false` keeps it out. Legends do not print it.
- **`instrument`, `family`**: section 4.
- **`<folder>.notes.md`, `<folder>.sources.md`**: the composer's personal notes and reading lists. Local, ignored by Git. Read them for context; never quote or publish them. They exist only on his computer.

## 10. Sources and rights

- Every sign or meaning that comes from someone names them in `source`, with the page. "Common practice" is not a source: leave it empty instead.
- Books: cite and say it in your own words. Never copy a figure, a table or a paragraph. A whole table of a book needs its author's permission.
- `09-tu/split-tones` is such a table (Adler-McKean 2020, p. 114). The composer decided on 2026-12-28 that it stays local. It is in `.gitignore` and has `publish: false`. Keep both.
- **Sonova UC** (Karl Andreas Hedman, NMH) is used with permission in the composer's scores. The permission does not cover giving the outlines away. The vault holds codes only. Never put a Sonova outline in an SVG, in `previews/` or in a manifest; `scripts/dispomat-draw.ts` skips every note with `glyph:`.
- **Glyph3 /Woodwinds** (Sebastiani, Barbaglia, Costa, Paladino, UNTREF 2019) is under the SIL Open Font License: the outlines in `00-wood` come from it and keep `license: OFL-1.1` and the names.
- **Veale and Gallois** recordings: Orchidea CSOL, Creative Commons, served by glip.
- The vault's own content is CC BY 4.0 (`LICENSE`), the code 0BSD (`LICENSE-CODE`). Do not bring in anything that cannot live under those terms, or give it its own `license`.
- No personal data, no paths of the composer's computer, no keys.

## 11. Recipes

**Add a sign from a score.** Find where the score writes it → ask what it means if no legend of the piece says it → search the vault for the same action → decide with section 6 → write the note → `npm run draw` → render the piece's legend → check → report.

**Add a sign that another instrument already has.** Never copy. Same action: promote (rule of two), then instances. Look in glip at "familia" to see what the sign already has.

**Correct a text.** Edit it in the note that owns it; an instance shows it by itself. Check with the manifest which notes change: search the old sentence in `manifest.json`.

**Change a drawing.** Edit the owner's SVG or its example. List its family first (`grep -l "of: 00-orq/closure" */*.md`) and look at every instance afterwards.

**Bring in a collection** (a font, a catalogue, another composer's list). Rights first (section 10). Then map every item to: existing note, instance, new note, or dataset. Report the map before writing if it has more than twenty items. Over a hundred similar items are a dataset.

**Add an instrument.** Folder, its note, `inherits`, `sco`. Do not fill it with techniques nobody asked for.

**Document a technique with a film or a sound.** `python3 tools/document.py <file> 12-timp/triangle-up --from 6.8 --to 8.3` lowers the noise, starts on the attack and writes into `_local/media/12-timp/`, which Git ignores. The name begins with the key of the note; what follows it is the caption (`up`). A local glip shows it, marked as local. When it is known who plays, who filmed and under which licence, move it beside the note, name them in `source`, and build. Never a sample from a commercial library, nor a film found on the web. Add `needs:` and `do:`.

**Add a beater.** One line in `tools/mallets.py`, one note in `12-mallets/`, run the tool, and in syno-web `node scripts/sco-mallets.mjs`: SCO keeps a copy of the drawings for scores that load no dispomat.

**Add a pose.** General poses go in `00-body`; a pose tied to an instrument lives in that instrument's folder as an instance (`of: 00-body/<key>`). Write `<key>.pose.json` with only the joints that differ from `00-body/neutral` (or from the parent in an instance), using VRM humanoid bone names and unit quaternions (`left` and `right` are always the performer's). For a mirrored version, use `of:` + `mirror: true` instead of duplicating joints. Generate the flat B/W `<key>.svg` from a fixed camera (`node tools/render-poses.mjs`), record `view:` in the note, leave texts in `draft` unless confirmed by the composer, and run `npm run build && npm test`.

**Review a language.** List with `grep -l "draft:.*nb" */*.md`. Prepare the texts for a native reader as a table (key, en, nb). After the reader answers, apply the corrections and take the language out of `draft` in those notes only.

**Give SCO a sign it cannot write yet.** Write the note with the drawing and an empty `sco`. The syntax is the work of syno-web, with its own rules (`AGENTS.md` there); when it exists, fill `sco`, replace the drawing by an `example`, and delete the SVG if no instance uses it.

**Clean up.** Allowed without asking: merging true copies into instances, fixing YAML, spelling, sources and order. Not allowed without asking: changing a meaning, a drawing or an axis that a score already uses.

## 12. Build and check

Everything runs from this folder. Node 20 or later, no packages. `draw` needs `syno-web` at `../../26-syno-web` and Python with `fonttools`.

| Command | Does |
|---|---|
| `npm run build` | checks the notes and writes the manifests and `previews.json`; writes nothing if there is a problem |
| `npm test` | only checks, and that the generated files are up to date |
| `npm run draw` | SCO draws the examples and the electronics, the fonts become shapes, and everything is built again |

A line that names a file is a problem: the build stops. A line that starts with `?` is a warning: fix it too.

**Before you call a change done**

1. `npm run draw` if a picture could have changed, else `npm run build`. Then `npm test`: 0 warnings, 0 problems.
2. Look at the pictures you touched, at full size and at 3 mm. A file that builds may still be empty or cropped.
3. Render what uses the notes. In syno-web: `npx tsx --test tests/sco-legend.test.ts`, and open the scores of `library/scores/pieces/` that write `@zzigo/dispomat` (Incursion is the reference: its legend must not change unless that was the intention).
4. `git diff` of `manifest.json`: only the ids you meant to change.
5. Look at glip with the local vault: `GLIP_DISPOMAT=<this folder> npm run dev` in `glip/apps/frontend`, then `/status#glyphs`. A sign can be opened by address: `/status#glyphs/09-tu/half-valve`.
6. If the work changed a rule, change this file in the same commit. Keep it true: a wrong contract is worse than a missing one.

## 13. Publish

Commit and push when the composer asked for the change or for its publication; a review, a question or a plan is not that.

- One commit for one idea. The subject says what changed for a reader of scores: `Tuba: half-valve is an instance of closure`.
- Notes, drawings and generated files go in the same commit.
- `git status` before `git add`: no `*.notes.md`, `*.sources.md`, `split-tones.md`, no Sonova outline.
- After the push, check that `https://raw.githubusercontent.com/zzigo/dispomat/HEAD/manifest.json` answers with your version. GitHub may take five minutes.
- A change that needs a new version of SCO or glip is published after them, not before.

**Report** in the composer's terms, briefly: which signs are new, changed or joined; what each means; what you inferred; what stays in draft; what you need from him. Not a list of files.

## 14. When to ask

Ask, with a concrete proposal and a picture, when:

- a meaning is not written anywhere, or two sources disagree;
- one drawing would have two meanings, or one action two drawings;
- a sign used in a score would change its look or its text;
- a right is unclear.

Do not ask about names of files, order, axes that exist, promotion by the rule of two, or anything this file decides. Do it and say it in the report.

When he answers, write the answer into the note (and here, if it is a rule), so nobody asks again.

## 15. State and backlog

Counts change; ask the build. Decisions, newest first:

- 2026-12-29. Percussion begins with the timpani ([ROADMAP-percussion.md](ROADMAP-percussion.md)). A beater is an exclusive state, `.mallet…`, by the composer. The × head is the dead stroke (dead stick), said by him, not the dead centre of the skin. The triangle film and the triangle and crotale sounds are his recordings, CC BY 4.0. The addresses `/perc/timpani/<key>` are printed in scores: a `path` never changes.
- 2026-12-28. The thickness of a line is its loudness (`00-orq/envelope`): confirmed by the composer. Every score prints the commit of this vault it was drawn with, so a push has a name on paper.
- 2026-12-29. `00-body/hands-rig.glb` was made by the composer in Blender, as he states. The Poser uses it.
- 2026-12-28. Sonova outlines stay on glip, from its own file; here only codes.
- 2026-12-28. Body and props enter the vault: `00-body` (`.pose.json` in VRM humanoid bone names, unit quaternions, `mirror: true` instances) and `00-props` (`.glb` < 1 MB), each with a flat B/W `.svg` for scores; `tools/pose.mjs` and `tools/render-poses.mjs` added.
- 2026-12-28. The vault is the only official collection; glip's Glyphs section reads it. Instances (`of:`) instead of copies. Electronics, Sonova (codes), Glyph3 and the datasets of multiphonics come in. The composer leaves the editing to agents.
- 2026-12-28. Licences: CC BY 4.0 and 0BSD. Split-tone table stays local.
- 2026-12-28. Texts in en, es, nb, de.

Open, in order of use:

1. Drafts: most `en`, `nb` and `de` texts have not been read by a player. Sonova has only `en` and `es`, taken from the names of the signs; they need sentences a player can use.
2. What the voice shares with the tuba of *Incursion*, by the composer: singing (green), whistling (orange), the envelope and phonetics as text. Not the others (`approach`, `withdraw`, `metal-mic`, `go-on`, `mouthpiece`). Do this while *Incursion* is rewritten in SCO, not before: its writing is older than `l[…]` and the modular grammar, and some signs will change.
3. Global or local is not urgent. Let scores decide it (section 6), one sign at a time.
4. Bass clarinet multiphonics M1 to M3 are in SCO (`techniques.ts`) and not here.
5. Oboe fingerings: SCO has M1 to M10 of 411. They enter from the page of the book, checked, never guessed.
6. Empty folders wait for a score that needs them. That is not a fault.
7. Body & props: composer review of initial `00-body` (`neutral`, `zazen`, `reach`, `reach-left`) and `00-props/pedal` texts/silhouettes; connect interactive pose editor in `glip` (`/status#glyphs`) and musical pose consumption in `syno-web` (SCO SVG + WORLD 3D animation).
