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
4. Metals: triangle, cymbals, tam-tam, gongs, crotales, almglocken, thundersheet. Bow, threaded rod, water, dome and edge.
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

Steps:

1. Modal bank for one drum: the preferred modes (1,1) (2,1) (3,1) (4,1) (5,1), near 1 : 1.5 : 2 : 2.44 : 2.9, and (0,1), which dies fast. Each mode has frequency, decay and shape.
2. `node0` to `node9` weigh each mode by its shape at that radius. The centre leaves only the (0,n) modes: dull, as the note says.
3. The beater is a contact pulse with mass and felt stiffness: soft is long, wood is short. `malletsoft` to `mallettimpaniwood` are its values. Loudness shortens the contact, it does not only scale it.
4. The pedal is the tension, continuous, inside the range that `12-timp/sizes` gives for the drum.
5. Damping is a loss added over an area: hand, dead stroke, felt, and the finger at half radius that leaves the octave.
6. Objects on the head: a second bank (triangle, crotale, cymbal, bowl) that drives the first at the point of contact. `12-timp/triangle` is the test: fixed partials about 1.55, 2.3, 2.75, 5.0 and 5.8 kHz over a resonance that glides.
7. Superball: stick and slip, as the bow of the violin model that syNo already has.
8. Compare with recordings of one drum, ours, with a named player and a licence.

## Sources

Gould 2011 · Stone 1980 · Solomon 2002 · Dierstein, Roth and Ruland 2018 · Lewis and Aguilar 2014 · Carter 1968 · Bucur 2022 · Papiotis and Papaioannou 2010. Cite with the page, in our own words; no figures, no tables.
