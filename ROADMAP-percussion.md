# Percussion: roadmap

The map for filling `12-*`. A step is done when a score uses it, a player can read it, and glip shows it. Tick here; decisions go to `AGENTS.md`, section 15.

## The shape

```
00-orq → 12-mallets → 12-perc → 12-timp
                              → 12-drumset
                              → 12-<family>
```

A percussion instrument is four questions, and each is an axis or a folder:

| Question | Axis | Holds until the next |
|---|---|---|
| With what? | `mallet` | yes |
| Where? | `place` | yes |
| How? | `stroke`, `grip` | the note, or until its own way back |
| And then? | `damping`, `pedal`, `on the head` | the note |

The address in glip follows the families a person would look for: `/perc/mallets/…`, `/perc/timpani/…`, later `/perc/skins/…`, `/perc/metals/…`, `/perc/woods/…`, `/perc/keyboards/…`.

## Order

1. Beaters (`12-mallets`). Drawn, in SCO as states. Missing: checked texts, a sound for each on one same drum.
2. Timpani (`12-timp`). Places, pedal, objects on the head, Carter's vocabulary, sizes by maker. Missing: films and sounds of every technique with `do:`; in SCO, the damping signs, the buzz roll and a change of beaters over a rest.
3. Skins: bass drum, tom-toms, snare drum, congas and bongos. `node0` to `node9`, dead stroke, rim and rim shot move from timpani or `12-perc` to where all of them read. Superball is promoted here the day a second drum needs it.
4. Metals: cymbals (`cym`), crash cymbals *a2* (`cym2`), hi-hat (`hihat`), tam-tam (`tamtam`), bossed gong (`gong`), tiger gong (`tigergong`), and Tibetan singing bowl (`bowl`) — unified High-Q phasor modal + nonlinear wave-turbulence bloom physical model built in `syno-web` (`src/audio/cymbal-model.ts`, `docs/CYMBALS.md`, 2027-01-02); glyphs and notes added in `12-perc/` (`bell`, `choke`, `choke-hard`, `hihat-pedal`, `hihat-chick`, `bow-edge`, `scrape`, `sizzle`, `cymbal-a2`, `tiger-gong-glide`, `rim-rub`, `freeze`). Remaining: triangle, crotales, almglocken, thundersheet, water, threaded rod, and private backup recordings.
5. Keyboards: vibraphone, marimba, xylophone, glockenspiel, tubular bells. Four mallets, motor, pedal, dead stroke, pitch bend, bow.
6. Woods and small instruments. Only the ones a score asks for.
7. Setups: the plan on the stage from `00-stage`, the staff or lines of each setup.

Take a family only when a score needs it. An empty folder is not a fault.

## Documentation of a technique

`needs:` and `do:` in the note, one film and one sound beside it, made with `tools/document.py`. A film shows both hands and the pedal, fixed camera, at least 720 high, the room silent for one second before the first stroke: that second is what the noise reduction learns from. Say who plays, who films and under which licence; until then the file waits in `_local/media/`.

## Physical model of the timpani

The controls are the axes above, so a score that is written today will play the model tomorrow.

- Papiotis and Papaioannou, *KETTLE* (SMC 2010, CC BY 3.0), gives the design of the controls: position, strength, beater, tuning and damping, continuous pitch, five drums, latency under 12 ms. Its sound is not a physical model: it is 750 samples (5 dynamics, 5 places, 3 beaters, 2 notes, 5 drums) and a crossfade between two notes shifted in pitch. It leaves out damping. Section 4.1 says why it did not take the physical way in 2010: the cost.
- What it measured is a test for us: a low note shifted up keeps the decay, a high note shifted down keeps the attack. A model whose tension really changes must not need that trick.
- The physics is in its references 10 and 11 (numerical models of the kettledrum: mallet, membrane, cavity and radiation), too heavy for real time as they stand.

Built on 2026-12-29 in syno-web, `src/audio/timpani-model.ts`; SCO plays it with `@t timp`. Every number has a source in the file.

- [x] The modes of the head, loaded with air and stiffened by the kettle: within 3 % of a drum measured at two tunings (Moosrainer and Fleischer 2000, in Bucur 2022, table 4.10). Decays after Fletcher and Rossing (Bucur, table 3.5).
- [x] `node0` to `node9` weigh each mode by its shape at that radius.
- [x] The beater is a mass on a felt spring, thrown (Rhaouti, Chaigne and Joly 1999). Contact comes out between 5 and 13 ms, shorter when hard or loud.
- [x] The pedal moves all the modes while they ring. A loud stroke tightens the head and starts up to 30 cents sharp.
- [x] Dead stroke, damping, rolls with two unequal hands, five drums dealt as a player would.
- [x] Triangle, crotale, cymbal and bowl on the head: a second bank that shakes the first. The fan that opens in `12-timp/triangle` when the pedal moves appears by itself.
- [ ] Superball: the slips follow a mode that is chosen, not found. A true stick and slip is the next step.
- [ ] The harmonic by a finger at half radius, and a cloth on the head.
- [ ] Cymbal and bowl have invented partials; record ours.
- [x] Live keys and the monitor of parameters in glip, with a choice between recording and model.
- [x] Measured against 18 recorded strokes and fitted to them: the mean difference went from 9.1 to 4.8 dB. In a score `timp` now plays recordings for felt strokes and rolls and the model for the rest; `timpM` is the model throughout.
- [ ] Compare by ear, with a player. Record our own drums, so that the samples can be public.

## Sources

Gould 2011 · Stone 1980 · Solomon 2002 · Dierstein, Roth and Ruland 2018 · Lewis and Aguilar 2014 · Carter 1968 · Bucur 2022 · Papiotis and Papaioannou 2010. Cite with the page, in our own words; no figures, no tables.
