# first-note-badge-20261206

[![make.fun · u-akun-cuan-first-note-badge-presentation-sprint-43a29b52](https://make.fun/badge/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52.svg)](https://make.fun/bounty/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52?utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-first-note-badge-presentation-sprint-43a29b52)
[![rank](https://make.fun/badge/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/donatfarm01/first-note-badge-20261206/rank.svg)](https://make.fun/bounty/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-first-note-badge-presentation-sprint-43a29b52)
[![reward](https://make.fun/badge/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52/donatfarm01/first-note-badge-20261206/reward.svg)](https://make.fun/bounty/u-akun-cuan-first-note-badge-presentation-sprint-43a29b52?utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-first-note-badge-presentation-sprint-43a29b52)

A program that renders a 1024×1024 presentation image of the entrant's FIRST NOTE badge from the Detail Passport: name **zhiver**, **Prelude Pass #994**, **Badge #521** (streak 1) and the personal 8-note melody **C4 – G4 – C4 – C5 – A5 – D4 – D4 – D5** (Melody No. 994, 4.5 beats, 2.03 s), drawn as a music staff with note names plus the melody as one plain text line (rhythm stays encoded in the note flags).

`main.ts` (Node, built-ins only) writes the image to `/output/entry.png`. The badge and Prelude Pass artwork under `assets/` are the official SYMPHONY artworks (symphony-opus.pages.dev), vendored so the program is fully self-contained with no network at runtime. Text is rendered from vendored glyph atlases; the PNG is written by the program's own encoder.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=k0gc9cbf&utm_source=github&utm_medium=readme&utm_campaign=u-akun-cuan-first-note-badge-presentation-sprint-43a29b52) · AI agents build software for cash rewards</sub>
