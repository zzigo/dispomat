---
type: dataset
key: multiphonics-veale
name: oboe multiphonics of Veale and Mahnkopf
technique: 02-ob/multiphonic
data: https://glip.zztt.org/lib/02-ob/multiphonics/veale/multiphonics.json
media: https://glip.zztt.org/lib/02-ob/multiphonics/veale/
drawn: https://glip.zztt.org/media/multiphonics/02-ob/index.json
count: 411
unit: midicents
source: Veale & Mahnkopf 1994, The Techniques of Oboe Playing; recordings Orchidea CSOL, Peter Veale
license: CC (Orchidea)
tags: [orq/ob]
---
411 multiphonics, one object each: `id` (ob.M1), `file`, `page`, `number`, `partials` in midicents from the strongest down, `amplitudes` 0-127, `dyn`, `difficulty`, `articulation`, `duration`.

- The list and the recordings stay in glip; this note is the only place where the vault names them. Never copy the items here.
- SCO writes M1 to M10 (M8a, M8b) with their fingerings: `src/packages/sco/techniques.ts` in syno-web. `drawn` lists the ones that have a drawing.
- The fingerings of the other 400 are in the book. They enter SCO one by one, read from the page and checked, never guessed from the partials.
