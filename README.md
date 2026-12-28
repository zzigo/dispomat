# dispomat

A composer's *disposición material*: the techniques, signs and instructions I write with, one folder per instrument.
It belongs to the composer, not to a piece. Open the folder as an Obsidian vault; `dispomat.base` shows it as tables.

## Folders

Numbers follow score order. `00-` folders hold what a whole family shares.
A name is looked up in the instrument, then in its family, then in `00-orq`: `19-vl` → `00-strings` → `00-orq`.
The nearest one wins, so a violin can have its own version of a family technique.

## One technique, one note

`00-strings/msp.md`:

| Property | Meaning |
|---|---|
| `key`, `alias` | the names a score calls it by |
| `term` | a name printed before the instruction in every language: *molto sul ponticello* |
| `order` | its place in an automatic legend |
| `axis` | what it changes; two values of one axis replace each other |
| `sign` | `native` `word` `glyph` `dress` `staff` `regime` |
| `print` | the word printed in the score |
| `states` | the values of its axis, each with its symbol: `bisel-open.svg` |
| `sco` | what SCO writes it with: a selector (`asp`), a word of the voice (`fry`), `vib3`, a head (`head.dot`), a lane and its shape (`bell.ring`), a colour written by hand (`"#green"`), `resultant`, or a list of them; empty if nothing does |
| `common` | `true`: an automatic legend leaves it out |
| `link` | a demo elsewhere |
| `draft` | languages not yet checked by a reader |

The instruction goes under `## en`, `## es`, `## nb`, `## de`: what the player does. `## example` holds a `sco` fragment.
Files with the note's name belong to it: `bisb.svg`, `bisb.mp3`.

## One sentence for the whole score, one note

`00-globals/` holds what is said again in every score: `cscore`, `accidentals`, `tremolo`. Type `phrase`, a `key`, and the four languages.
`only: score` keeps it out of the parts. `rule: accidentals note` is what the score must be written with for the sentence to be true.

## One table, one note

Type `table`: what a technique needs listed, such as `09-tu/split-tones` (ratio, pitches, loudness, valves). The first table of the note goes into the manifest,
one object for each row, by the names of its columns. `source` says where it comes from. A legend does not print it. `publish: false` keeps a table out of the manifest.

## Manifest

Symbols travel inside the manifest, so one file is all a score has to fetch.
`npm run build` writes `manifest.json` for everything and one in each folder with techniques, so a folder can be shared alone.
`npm test` checks the notes. Never edit a manifest by hand.

## What stays local

`*.notes.md` (personal notes, scans) and `*.sources.md` (reading lists) are in `.gitignore`, and so is `09-tu/split-tones`, the table of a published book.

## Drafts

A note lists in `draft` the languages nobody has checked yet: today most of the English, Norwegian and German. Read them before you copy them into a score.

## Licence

Texts, signs, phrases and manifests: [CC BY 4.0](LICENSE). Use them, translate them and change them, in published and paid scores too, and name the source:

> Signs: dispomat, L. Azzigotti, CC BY 4.0, github.com/zzigo/dispomat

`build.mjs`: [0BSD](LICENSE-CODE), no conditions.
