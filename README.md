# FIRST NOTE — Badge Presentation Sprint

Entry for the make.fun bounty
`u-akun-cuan-first-note-badge-presentation-sprint-43a29b52`.

`main.ts` (Node, built-ins only) renders a "Detail Passport" frame to
`/output/entry.png` (1024x1024): the entrant's FIRST NOTE badge stamp —
name **zhiver**, **Prelude Pass #994**, **Badge #521** (streak 1) and the
personal 8-note melody **C4 – G4 – C4 – C5 – A5 – D4 – D4 – D5**
(Melody No. 994, 4.5 beats, 2.03 s) — drawn as a music staff with note
names and rhythms.

The badge and Prelude Pass artwork under `assets/` are the official
SYMPHONY artworks (symphony-opus.pages.dev), vendored so the program is
fully self-contained with no network at runtime. Text is rendered from
vendored glyph atlases; the PNG is written by the program's own encoder.

Run: `node main.ts` (Node 22+).
