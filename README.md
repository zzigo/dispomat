# dispomat

A composer's *disposición material*: the techniques, signs and instructions I write with, one folder per instrument.
It belongs to the composer, not to a piece. Open the folder as an Obsidian vault; `dispomat.base` shows it as tables and as a gallery.

Scores written with syNo SCO read it for their legends, and [glip](https://glip.zztt.org/status#glyphs) shows it whole.

## How it is made

One folder per instrument, in score order; `00-` folders hold what a family or everybody shares. One note per technique: what the player does, in English, Spanish,
Norwegian and German, its sign, and how SCO writes it. A sign that several instruments share is written once, and each one changes only what differs (`of:`).

The vault is kept by agents. [AGENTS.md](AGENTS.md) is their contract, and the full description of every property.

## Use it

In a score: `!legend[ @zzigo/dispomat msp half-valve ]`, `!legendauto @zzigo/dispomat`, `!globals[ @zzigo/dispomat cscore ]`.
Elsewhere: `manifest.json` holds everything, symbols included; each folder has its own. `previews.json` holds the drawings of the signs that SCO draws itself.

`npm run build` writes them, `npm test` checks the notes, `npm run draw` draws the previews again.

## Drafts

A note lists in `draft` the languages nobody has checked yet: today most of the English, Norwegian and German. Read them before you copy them into a score.

## Licence

Texts, signs, phrases and manifests: [CC BY 4.0](LICENSE), except where a note says otherwise: the woodwind elements of Glyph3 (UNTREF, 2019) are under the SIL Open Font License. Use them, translate them and change them, in published and paid scores too, and name the source:

> Signs: dispomat, L. Azzigotti, CC BY 4.0, github.com/zzigo/dispomat

`build.mjs` and `tools/`: [0BSD](LICENSE-CODE), no conditions.
