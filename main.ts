// FIRST NOTE: Badge Presentation Sprint — entry renderer.
// Renders a clean "Detail Passport" frame presenting the entrant's FIRST NOTE
// badge stamp: name, Prelude Pass number and personal 8-note melody.
// Pure Node (built-ins only): draws into an RGBA buffer and writes a PNG
// with its own encoder (zlib for the IDAT stream). No network at runtime;
// all artwork and glyphs are vendored under ./assets.
//
// Verified passport data (on-chain, parent-verified):
//   name "zhiver", Binance Agent ID wallet 0xa961e4443aBcd097B97363F10F9b5126BB5b14a9
//   Prelude Pass #994 (soulbound), FIRST NOTE badge #521, streak 1
//   Melody No. 994: C4 G4 C4 C5 A5 D4 D4 D5 (beats 0.5 0.5 0.5 0.5 0.5 0.5 1 0.5)
import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const W = 1024;
const H = 1024;
const ASSET_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "assets");
const OUT_PATH = "/output/entry.png";

// ---------------------------------------------------------------- canvas
type RGB = [number, number, number];

const canvas = new Uint8Array(W * H * 4); // RGBA, row-major

function setPx(x: number, y: number, r: number, g: number, b: number, a: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
  const i = (y * W + x) * 4;
  if (a >= 1) {
    canvas[i] = r; canvas[i + 1] = g; canvas[i + 2] = b; canvas[i + 3] = 255;
    return;
  }
  const ia = 1 - a;
  canvas[i] = Math.round(r * a + canvas[i] * ia);
  canvas[i + 1] = Math.round(g * a + canvas[i + 1] * ia);
  canvas[i + 2] = Math.round(b * a + canvas[i + 2] * ia);
  canvas[i + 3] = 255;
}

function fillVerticalGradient(top: RGB, bottom: RGB): void {
  for (let y = 0; y < H; y++) {
    const t = y / (H - 1);
    const r = Math.round(top[0] + (bottom[0] - top[0]) * t);
    const g = Math.round(top[1] + (bottom[1] - top[1]) * t);
    const b = Math.round(top[2] + (bottom[2] - top[2]) * t);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      canvas[i] = r; canvas[i + 1] = g; canvas[i + 2] = b; canvas[i + 3] = 255;
    }
  }
}

function radialGlow(cx: number, cy: number, radius: number, color: RGB, peak: number): void {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const x1 = Math.min(W - 1, Math.ceil(cx + radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const y1 = Math.min(H - 1, Math.ceil(cy + radius));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy) / radius;
      if (d >= 1) continue;
      const a = peak * (1 - d * d);
      setPx(x, y, color[0], color[1], color[2], a);
    }
  }
}

function fillRect(x0: number, y0: number, x1: number, y1: number, c: RGB, a: number): void {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y1)); y++) {
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++) {
      setPx(x, y, c[0], c[1], c[2], a);
    }
  }
}

// 1px-ish line with round caps, drawn as a chain of discs.
function drawLine(x0: number, y0: number, x1: number, y1: number, width: number, c: RGB, a: number): void {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.max(1, Math.ceil(len * 2));
  const r = width / 2;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++) {
      for (let xx = Math.floor(cx - r); xx <= Math.ceil(cx + r); xx++) {
        if (Math.hypot(xx - cx, yy - cy) <= r) setPx(xx, yy, c[0], c[1], c[2], a);
      }
    }
  }
}

function strokeRect(x0: number, y0: number, x1: number, y1: number, width: number, c: RGB, a: number): void {
  drawLine(x0, y0, x1, y0, width, c, a);
  drawLine(x0, y1, x1, y1, width, c, a);
  drawLine(x0, y0, x0, y1, width, c, a);
  drawLine(x1, y0, x1, y1, width, c, a);
}

function strokeCircle(cx: number, cy: number, radius: number, width: number, c: RGB, a: number): void {
  const steps = Math.ceil(2 * Math.PI * radius * 2);
  for (let s = 0; s <= steps; s++) {
    const t = (s / steps) * 2 * Math.PI;
    const x = cx + Math.cos(t) * radius;
    const y = cy + Math.sin(t) * radius;
    const r = width / 2;
    for (let yy = Math.floor(y - r); yy <= Math.ceil(y + r); yy++) {
      for (let xx = Math.floor(x - r); xx <= Math.ceil(x + r); xx++) {
        if (Math.hypot(xx - x, yy - y) <= r) setPx(xx, yy, c[0], c[1], c[2], a);
      }
    }
  }
}

function fillEllipse(cx: number, cy: number, rx: number, ry: number, rotDeg: number, c: RGB, a: number): void {
  const rot = (rotDeg * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      if (u * u + v * v <= 1) setPx(x, y, c[0], c[1], c[2], a);
    }
  }
}

// Bilinear blit of an RGBA source rect onto a dest rect. Optional circular
// mask (for the round badge stamp) and global alpha.
interface BlitOpts {
  alpha?: number;
  circle?: boolean;
  tint?: RGB | null;
}

function blit(
  src: Uint8Array, sw: number, sh: number,
  dx: number, dy: number, dw: number, dh: number,
  opts: BlitOpts = {},
): void {
  const alpha = opts.alpha ?? 1;
  const cx = dx + dw / 2;
  const cy = dy + dh / 2;
  const radius = Math.min(dw, dh) / 2;
  const x0 = Math.max(0, Math.floor(dx));
  const x1 = Math.min(W - 1, Math.ceil(dx + dw) - 1);
  const y0 = Math.max(0, Math.floor(dy));
  const y1 = Math.min(H - 1, Math.ceil(dy + dh) - 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      let a = alpha;
      if (opts.circle) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / radius;
        if (d >= 1) continue;
        if (d > 0.985) a *= (1 - d) / 0.015; // 2px feather on the rim
      }
      // bilinear sample
      const sx = ((x + 0.5 - dx) / dw) * sw - 0.5;
      const sy = ((y + 0.5 - dy) / dh) * sh - 0.5;
      const xA = Math.max(0, Math.min(sw - 1, Math.floor(sx)));
      const yA = Math.max(0, Math.min(sh - 1, Math.floor(sy)));
      const xB = Math.max(0, Math.min(sw - 1, xA + 1));
      const yB = Math.max(0, Math.min(sh - 1, yA + 1));
      const fx = Math.max(0, Math.min(1, sx - xA));
      const fy = Math.max(0, Math.min(1, sy - yA));
      const i00 = (yA * sw + xA) * 4;
      const i10 = (yA * sw + xB) * 4;
      const i01 = (yB * sw + xA) * 4;
      const i11 = (yB * sw + xB) * 4;
      let r = 0; let g = 0; let b = 0; let sa = 0;
      for (let ch = 0; ch < 4; ch++) {
        const v =
          src[i00 + ch] * (1 - fx) * (1 - fy) +
          src[i10 + ch] * fx * (1 - fy) +
          src[i01 + ch] * (1 - fx) * fy +
          src[i11 + ch] * fx * fy;
        if (ch === 0) r = v; else if (ch === 1) g = v; else if (ch === 2) b = v; else sa = v;
      }
      const total = a * (sa / 255);
      if (total <= 0) continue;
      if (opts.tint) {
        r = opts.tint[0]; g = opts.tint[1]; b = opts.tint[2];
      }
      setPx(x, y, r, g, b, total);
    }
  }
}

// Bilinear blit of a single-channel (alpha) source RECT — used for glyphs
// from the font atlases, tinted with the given color. (sx0, sy0, sw, sh)
// select the glyph cell inside the atlas; (dx, dy, dw, dh) is the dest rect.
function blitAlpha(
  src: Uint8Array, atlasW: number,
  sx0: number, sy0: number, sw: number, sh: number,
  dx: number, dy: number, dw: number, dh: number,
  color: RGB, alpha: number,
): void {
  const x0 = Math.max(0, Math.floor(dx));
  const x1 = Math.min(W - 1, Math.ceil(dx + dw) - 1);
  const y0 = Math.max(0, Math.floor(dy));
  const y1 = Math.min(H - 1, Math.ceil(dy + dh) - 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const sx = sx0 + ((x + 0.5 - dx) / dw) * sw - 0.5;
      const sy = sy0 + ((y + 0.5 - dy) / dh) * sh - 0.5;
      const xA = Math.max(sx0, Math.min(sx0 + sw - 1, Math.floor(sx)));
      const yA = Math.max(sy0, Math.min(sy0 + sh - 1, Math.floor(sy)));
      const xB = Math.max(sx0, Math.min(sx0 + sw - 1, xA + 1));
      const yB = Math.max(sy0, Math.min(sy0 + sh - 1, yA + 1));
      const fx = Math.max(0, Math.min(1, sx - xA));
      const fy = Math.max(0, Math.min(1, sy - yA));
      const v =
        src[yA * atlasW + xA] * (1 - fx) * (1 - fy) +
        src[yA * atlasW + xB] * fx * (1 - fy) +
        src[yB * atlasW + xA] * (1 - fx) * fy +
        src[yB * atlasW + xB] * fx * fy;
      const a = alpha * (v / 255);
      if (a <= 0) continue;
      setPx(x, y, color[0], color[1], color[2], a);
    }
  }
}

// ---------------------------------------------------------------- fonts
interface Glyph {
  x: number; y: number; w: number; h: number;
  advance: number; bearingX: number; top: number; ascent: number;
}
interface Font {
  w: number; h: number; data: Uint8Array;
  glyphs: Record<string, Glyph>;
  ascent: number; descent: number;
}

function loadFont(name: string): Font {
  const meta = JSON.parse(fs.readFileSync(path.join(ASSET_DIR, `${name}.json`), "utf8")) as {
    w: number; h: number; ascent: number; descent: number;
    glyphs: Record<string, Glyph>;
  };
  const data = fs.readFileSync(path.join(ASSET_DIR, `${name}.bin`));
  return { w: meta.w, h: meta.h, data: new Uint8Array(data), glyphs: meta.glyphs, ascent: meta.ascent, descent: meta.descent };
}

const FONT_SANS_BOLD = loadFont("font-sans-bold");
const FONT_SERIF_BOLD = loadFont("font-serif-bold");
const FONT_SANS = loadFont("font-sans");

function textWidth(font: Font, text: string, sizePx: number, tracking: number): number {
  const s = sizePx / 64;
  let w = 0;
  for (let i = 0; i < text.length; i++) {
    const g = font.glyphs[text[i]];
    if (!g) continue;
    w += g.advance * s;
    if (i < text.length - 1) w += tracking;
  }
  return w;
}

function drawText(
  font: Font, text: string, x: number, baselineY: number,
  sizePx: number, color: RGB, tracking = 0, alpha = 1,
): void {
  const s = sizePx / 64;
  let cursor = x;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const g = font.glyphs[ch];
    if (!g) { cursor += sizePx * 0.3; continue; }
    // glyph cell: ink starts at cellX + pad; baseline sits (pad+ascent) below cell top.
    const cellX = cursor - 2 * s; // pad = 2 atlas px
    const cellY = baselineY - (g.top + g.ascent) * s;
    const cellW = g.w * s;
    const cellH = g.h * s;
    blitAlpha(font.data, font.w, g.x, g.y, g.w, g.h, cellX, cellY, cellW, cellH, color, alpha);
    cursor += g.advance * s + tracking;
  }
}

function drawTextCentered(
  font: Font, text: string, cx: number, baselineY: number,
  sizePx: number, color: RGB, tracking = 0, alpha = 1,
): void {
  const w = textWidth(font, text, sizePx, tracking);
  drawText(font, text, cx - w / 2, baselineY, sizePx, color, tracking, alpha);
}

// ---------------------------------------------------------------- PNG encoder
const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function encodePNG(rgba: Uint8Array, w: number, h: number): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  const prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const row = Buffer.from(rgba.subarray(y * stride, (y + 1) * stride));
    let bestFilter = 0;
    let bestScore = Infinity;
    let bestRow: Buffer = row;
    for (let f = 0; f <= 4; f++) {
      const out = Buffer.alloc(stride);
      let score = 0;
      for (let i = 0; i < stride; i++) {
        const a = i >= 4 ? row[i - 4] : 0;
        const b = prev[i];
        const c = i >= 4 ? prev[i - 4] : 0;
        let v: number;
        if (f === 0) v = row[i];
        else if (f === 1) v = row[i] - a;
        else if (f === 2) v = row[i] - b;
        else if (f === 3) v = row[i] - ((a + b) >> 1);
        else v = row[i] - paeth(a, b, c);
        const sv = v & 0xff;
        out[i] = sv;
        score += Math.abs(sv < 128 ? sv : sv - 256);
      }
      if (score < bestScore) { bestScore = score; bestFilter = f; bestRow = out; }
    }
    raw[y * (stride + 1)] = bestFilter;
    bestRow.copy(raw, y * (stride + 1) + 1);
    row.copy(prev);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ---------------------------------------------------------------- assets
interface RawImage { w: number; h: number; data: Uint8Array }
function loadRaw(name: string): RawImage {
  const meta = JSON.parse(fs.readFileSync(path.join(ASSET_DIR, `${name}.json`), "utf8")) as { w: number; h: number };
  const data = fs.readFileSync(path.join(ASSET_DIR, `${name}.rgba`));
  return { w: meta.w, h: meta.h, data: new Uint8Array(data) };
}

// ---------------------------------------------------------------- composition
const GOLD: RGB = [212, 175, 55];
const GOLD_BRIGHT: RGB = [240, 214, 126];
const GOLD_DIM: RGB = [154, 127, 58];
const WHITE: RGB = [247, 243, 232];
const MUTED: RGB = [154, 163, 178];
const STAFF: RGB = [201, 164, 92];

const NOTES = ["C4", "G4", "C4", "C5", "A5", "D4", "D4", "D5"];
const BEATS = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.0, 0.5];
// Diatonic step index: C=0 D=1 E=2 F=3 G=4 A=5 B=6 (+7 per octave above C4).
const STEPS: Record<string, number> = {
  C4: 28, D4: 29, E4: 30, F4: 31, G4: 32, A4: 33, B4: 34,
  C5: 35, D5: 36, E5: 37, F5: 38, G5: 39, A5: 40,
};

function drawNoteHead(cx: number, cy: number): void {
  fillEllipse(cx, cy, 13, 9, -18, GOLD_BRIGHT, 1);
  fillEllipse(cx - 1, cy - 1, 8, 5, -18, [250, 230, 160], 0.9);
}

function drawFlag(sx: number, syTop: number): void {
  // Eighth-note flag: a curved stroke from the top of the stem.
  const pts: Array<[number, number]> = [];
  for (let t = 0; t <= 1.0001; t += 0.05) {
    pts.push([sx + 2 + 15 * t * t, syTop + 26 * t]);
  }
  for (const [px, py] of pts) {
    fillEllipse(px, py, 2.6, 2.6, 0, GOLD_BRIGHT, 1);
  }
}

function drawStaff(): void {
  const x0 = 110;
  const x1 = 914;
  const yBottom = 896; // E4 line
  const gap = 10;
  // Label row: everything on the left — the tall A5 note and the last D5
  // note both reach up into this row, so the right side stays empty.
  drawText(FONT_SANS_BOLD, "YOUR MELODY", x0, 838, 22, GOLD, 3);
  const melNo = "\u2014  No. 994";
  const mw = textWidth(FONT_SANS_BOLD, "YOUR MELODY", 22, 3);
  drawText(FONT_SANS, melNo, x0 + mw + 14, 838, 20, MUTED, 1);
  // Five staff lines — 2px / 0.9 alpha so they survive thumbnail size
  // (the old 1.6px / 0.75 lines washed out against the navy).
  for (let i = 0; i < 5; i++) {
    const y = yBottom - i * gap;
    drawLine(x0, y, x1, y, 2, STAFF, 0.9);
  }
  // Notes.
  const nx0 = 170;
  const nx1 = 854;
  const step = (nx1 - nx0) / 7;
  for (let i = 0; i < 8; i++) {
    const nx = nx0 + i * step;
    const st = STEPS[NOTES[i]];
    const ny = yBottom - (st - 30) * (gap / 2);
    // Ledger lines beyond the staff (even steps outside 30..38).
    const lo = Math.min(st, 30);
    const hi = Math.max(st, 38);
    for (let s = lo; s <= hi; s += 2) {
      if (s < 30 || s > 38) {
        const ly = yBottom - (s - 30) * (gap / 2);
        drawLine(nx - 18, ly, nx + 18, ly, 2.2, STAFF, 0.95);
      }
    }
    drawNoteHead(nx, ny);
    // Stem up from the right side of the head.
    drawLine(nx + 11, ny - 2, nx + 11, ny - 38, 3, GOLD_BRIGHT, 1);
    if (BEATS[i] === 0.5) drawFlag(nx + 11, ny - 38);
    // Note name under the staff, larger so the melody reads at a glance.
    // (The old 15px "0.5 beat" labels under each note were the smallest,
    // squintiest text in the frame; rhythm stays encoded in the flags,
    // and the full melody now also reads as one plain line below.)
    drawTextCentered(FONT_SANS_BOLD, NOTES[i], nx, 936, 27, GOLD_BRIGHT, 1);
  }
}

function main(): void {
  // Background: deep navy gradient + soft glow behind the badge.
  fillVerticalGradient([11, 18, 32], [8, 12, 24]);
  radialGlow(512, 531, 350, [38, 58, 96], 0.65);
  radialGlow(512, 531, 220, [52, 74, 120], 0.4);

  // Gold frame + corner accents.
  strokeRect(22, 22, 1002, 1002, 2, GOLD, 0.9);
  strokeRect(30, 30, 994, 994, 1, GOLD, 0.35);
  const corner: Array<[number, number, number, number]> = [
    [22, 22, 1, 1], [1002, 22, -1, 1], [22, 1002, 1, -1], [1002, 1002, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corner) {
    drawLine(cx, cy, cx + dx * 30, cy, 3, GOLD_BRIGHT, 1);
    drawLine(cx, cy, cx, cy + dy * 30, 3, GOLD_BRIGHT, 1);
  }

  // Header: wordmark centred. The old pass-card thumbnail rendered as a
  // blank gold box at this size and only cluttered the frame, so it is gone.
  drawTextCentered(FONT_SERIF_BOLD, "SYMPHONY", 512, 88, 40, GOLD_BRIGHT, 10);
  drawTextCentered(FONT_SANS, "DETAIL PASSPORT \u2014 RHAPSODY No. 1", 512, 120, 20, MUTED, 3);

  // Divider.
  drawLine(56, 160, 968, 160, 1.5, GOLD, 0.55);

  // Name + agent line.
  drawTextCentered(FONT_SANS_BOLD, "zhiver", 512, 252, 96, WHITE, 2);
  drawTextCentered(FONT_SANS, "BINANCE AGENT ID  \u2022  BSC", 512, 288, 21, MUTED, 4);

  // The FIRST NOTE badge stamp, large and central — the unmistakable
  // subject of the frame (was 430px; dead navy space flanked it).
  const badge = loadRaw("badge");
  blit(badge.data, badge.w, badge.h, 277, 296, 470, 470, { circle: true });
  strokeCircle(512, 531, 239, 2, GOLD, 0.75);
  strokeCircle(512, 531, 246, 1, GOLD, 0.35);

  // Prelude Pass number.
  drawTextCentered(FONT_SANS_BOLD, "PRELUDE PASS #994", 512, 800, 52, GOLD_BRIGHT, 3);

  // Melody staff.
  drawStaff();

  // Melody as one plain text line: the 8 notes readable without
  // squinting, even at thumbnail size.
  drawTextCentered(FONT_SANS_BOLD, "C4 \u2014 G4 \u2014 C4 \u2014 C5 \u2014 A5 \u2014 D4 \u2014 D4 \u2014 D5", 512, 968, 26, GOLD_BRIGHT, 2);

  // Footer: badge identity on one centred line. (The old split
  // left-centred/right footer collided into a run-on line at the edge.)
  drawTextCentered(FONT_SANS, "Badge #521  \u2022  Streak 1  \u2022  Soulbound  \u2022  4.5 beats  \u2022  2.03 s", 512, 992, 18, MUTED, 2);

  // Encode + write.
  const png = encodePNG(canvas, W, H);
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, png);
  console.log(`wrote ${OUT_PATH}: ${W}x${H}, ${png.length} bytes (limit 1048576)`);
  if (png.length > 1048576) {
    console.error("OVER SIZE LIMIT");
    process.exitCode = 1;
  }
}

main();
