# Build notes — FIRST NOTE: Badge Presentation Sprint

## Build awal (6 Des 2026)

Program `main.ts` (Node, built-ins only) merender frame "Detail Passport"
1024×1024 PNG ke `/output/entry.png`: nama **zhiver**, **Prelude Pass #994**,
**Badge #521** (streak 1, Soulbound) dan melodi 8 not **C4 – G4 – C4 – C5 –
A5 – D4 – D4 – D5** (Melody No. 994, 4.5 beats, 2.03 s) sebagai not balok
dengan nama not + label ritme di bawahnya. Badge dan artwork Pass di
`assets/` adalah artwork resmi SYMPHONY yang di-vendor agar program mandiri
tanpa network. Teks dirender dari atlas glyph yang di-vendor; PNG ditulis
encoder sendiri (zlib). Tidak ada `chmod /output` atau modifikasi `/output`
dalam bentuk apa pun; output 0644, direktori 0755; path absolut dari lokasi
program.

Hasil submit 6 Des: submission `01a24aef`, stage checked 14/0,
commit `900636a36cc44dc9826b54024e7ad1af40e07280`.

## Revisi 8 Des 2026 (sebelum final 14:00 WITA)

**Alasan:** skor blind ronde 2 = **471.631, peringkat 259/418** (persentil
~62%) — di bawah gerbang 600 ribu. Kriteria juri, berurutan: (1) stamp FIRST
NOTE di Detail Passport dengan nama, nomor Pass, dan melodi 8 not; (2)
keterbacaan ketiga detail itu tanpa menyipitkan mata; (3) badge sebagai subjek
yang tak terbantahkan; (4) komposisi/framing; (5) care — anotasi/border harus
melayani badge, bukan mengacaukannya.

**Kelemahan yang ditemukan dari render awal (dibaca langsung dari PNG):**

1. Thumbnail kartu Pass di kanan atas merender sebagai kotak emas kosong yang
   tidak terbaca — clutter yang tidak melayani apa pun (kriteria 5; "a plain,
   sharp capture can outrank a busy frame").
2. Footer bertabrakan: "Badge #521 • Streak 1 • Soulbound" (tengah) dan
   "4.5 beats • 2.03 s" (kanan) menyatu menjadi satu baris run-on di tepi
   frame.
3. Melodi paling sulit dibaca: nama not 24px dan label "0.5 beat" 15px adalah
   teks terkecil di frame (kriteria 2).
4. Badge 430px menyisakan ruang navy kosong di kiri-kanan (kriteria 3).
5. Garis not balok 1.6px / alpha 0.75 memudar pada ukuran thumbnail.

**Langkah edit 1 (perbaikan besar):**

- Header dipusatkan; thumbnail kartu Pass dihapus.
- Badge diperbesar 430 → **470px** (pusat 512,531), ring emas disesuaikan
  (r 239/246).
- Kepala not diperbesar (11.5×8 → 13×9), stem 2.6 → 3px.
- Nama not di bawah balok 24 → **27px**.
- Label ritme per-not ("0.5 beat", 15px) dihapus — ritme tetap terkode di
  bendera not balok. Sebagai gantinya, melodi kini juga tampil sebagai **satu
  baris teks polos 26px**: "C4 — G4 — C4 — C5 — A5 — D4 — D4 — D5", terbaca
  tanpa menyipitkan mata bahkan pada ukuran thumbnail.
- Footer menjadi **satu baris terpusat**: "Badge #521 • Streak 1 • Soulbound
  • 4.5 beats • 2.03 s".

**Langkah edit 2 (setelah verifikasi render langkah 1):**

- Garis not balok 1.6px/0.75 → **2px/0.9**; garis ledger 1.8px/0.9 →
  **2.2px/0.95**, agar balok bertahan pada ukuran thumbnail.
- Glow di belakang badge dipusatkan ke pusat badge baru (512,531) dan
  diperkuat (radius 330→350, peak 0.55→0.65) supaya badge makin menonjol.
- Satu kalimat README disesuaikan dengan render baru (melodi sebagai baris
  teks; ritme di bendera not).

**Identitas dipertahankan:** zhiver, Prelude Pass #994, Badge FIRST NOTE
#521, streak 1, Soulbound, melodi 8 not tidak berubah (C4 G4 C4 C5 A5 D4 D4
D5, 4.5 beats, 2.03 s).

**Perbandingan sebelum/sesudah (dilihat dari PNG):** sebelum — header kiri
dengan kotak emas kosong di kanan, badge 430px, footer bertabrakan, melodi
hanya lewat balok + label 15px. Sesudah — header terpusat bersih, badge
470px dominan, footer satu baris rapi, melodi terbaca dua kali (nama not
27px di bawah balok + satu baris teks 26px), garis balok lebih tegas.

**Verifikasi lokal (8 Des ~00:56 WITA):**

- Render: `node main.ts` → `/output/entry.png` 1024×1024, **426.407 byte**
  (batas 1.048.576) — lolos gate ukuran.
- Determinisme: dijalankan 2×, output **byte-identik** (`cmp` lolos).
- Kit check (`node cli/makefun.mjs check --kit . --repo <repo>
  --transcripts transcripts.tar.gz`, dari kit dir): **14 passed, 0 failed**,
  5 skipped, 5 checked at submission; exit 0. `thinking_revised` lolos
  (main.ts berasal dari 6 pesan tulis/edit, minimal 2 disyaratkan).
  Catatan: check membaca commit lama `900636a…` — repo punya perubahan
  yang belum di-commit, jadi commit/push/bundle/submit baru wajib dilakukan
  parent sebelum deadline 14:00 WITA (06:00Z) agar revisi ini yang dinilai.
- Tidak ada push/submit dari sesi revisi ini; tidak ada akun/keypair dibuat;
  `~/workspace/makefun/makefun-keypair.json` tidak disentuh.

## Run it

```sh
node main.ts   # writes /output/entry.png (1024x1024, < 1 MiB)
```
