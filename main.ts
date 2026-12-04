// THE WORLD — Friday, 4 December 2026.
// A procedural newspaper front page: 30 sourced stories from all six
// continents, drawn pixel by pixel with a hand-made 5x7 bitmap font and a
// from-scratch PNG encoder. Node 22, standard library only, no network.
// Deterministic: no dates from the clock, no randomness, no timestamps.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---- palette: newsprint ----
const PAPER: RGB = [248, 244, 232];
const INK: RGB = [18, 18, 18];
const GREY: RGB = [90, 86, 76];
const RED: RGB = [139, 26, 26];
const WHITE: RGB = [255, 255, 255];
const RULE: RGB = [40, 40, 40];

type RGB = [number, number, number];

// ---- 5x7 bitmap font ('.' empty, '#' filled). Uppercase, digits, punctuation. ----
const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '...#.', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '.##..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.#...'],
  "'": ['..#..', '..#..', '..#..', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '/': ['....#', '....#', '...#.', '..#..', '.#...', '#....', '#....'],
  '(': ['...##', '..#..', '.#...', '.#...', '.#...', '..#..', '...##'],
  ')': ['##...', '..#..', '...#.', '...#.', '...#.', '..#..', '##...'],
  '%': ['#...#', '#..#.', '...#.', '..#..', '.#...', '.#..#', '#...#'],
  '&': ['.##..', '#..#.', '#..#.', '.#...', '#.#.#', '#..#.', '.##.#'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.#.#.', '.....', '.....', '.....', '.....'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '*': ['.....', '.#.#.', '.###.', '#####', '.###.', '.#.#.', '.....'],
};

// ---- canvas ----
class Canvas {
  data = new Uint8Array(W * H * 3);
  constructor() {
    for (let i = 0; i < W * H; i++) {
      this.data[i * 3] = PAPER[0];
      this.data[i * 3 + 1] = PAPER[1];
      this.data[i * 3 + 2] = PAPER[2];
    }
  }
  px(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.px(xx, yy, c);
  }
  hline(x: number, y: number, w: number, c: RGB, th = 1): void {
    this.rect(x, y, w, th, c);
  }
  vline(x: number, y: number, h: number, c: RGB, th = 1): void {
    this.rect(x, y, th, h, c);
  }
  // Draw one glyph cell; returns advance in px.
  glyph(ch: string, x: number, y: number, s: number, c: RGB): number {
    const g = FONT[ch] ?? FONT['?']!;
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r]![col] === '#') this.rect(x + col * s, y + r * s, s, s, c);
      }
    }
    return 6 * s;
  }
  text(str: string, x: number, y: number, s: number, c: RGB, bold = false): number {
    let cx = x;
    for (const ch of str.toUpperCase()) {
      this.glyph(ch, cx, y, s, c);
      if (bold) this.glyph(ch, cx + 1, y, s, c);
      cx += 6 * s;
    }
    return cx - x;
  }
  textWidth(str: string, s: number): number {
    return str.length * 6 * s - s;
  }
  centered(str: string, y: number, s: number, c: RGB, bold = false, cx0 = 0, cx1 = W): void {
    const w = this.textWidth(str, s);
    this.text(str, cx0 + Math.floor((cx1 - cx0 - w) / 2), y, s, c, bold);
  }
}

// Greedy word wrap: lines of at most maxChars characters.
function wrap(text: string, maxChars: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur === '' ? w : cur + ' ' + w;
    if (next.length <= maxChars) cur = next;
    else {
      if (cur !== '') lines.push(cur);
      cur = w;
    }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}

// ---- PNG encoder (deterministic: fixed zlib level, no ancillary chunks) ----
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    Buffer.from(cv.data.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- the day's news: 30 stories, all six continents ----
// headline: punchy, wraps to at most 2 lines at scale 2 in a column.
// summary: one line of fact + short source tag, wraps to at most 2 lines.
interface Story {
  h: string;
  s: string;
}

const LEAD: Story = {
  h: 'KYIV MOURNS AS RUSSIA BOMBS CAPITAL FOR THIRD DAY',
  s: 'OASIS MALL STRIKE KILLS 4, WOUNDS 26; DAY OF MOURNING - BBC',
};

interface Section {
  name: string;
  color: RGB;
  stories: Story[];
  headerCount?: number; // stories counted in the header (lead story counts for Europe)
}

const SECTIONS: Section[] = [
  {
    name: 'EUROPE',
    color: [31, 78, 121],
    headerCount: 5, // 4 below + the Kyiv lead story on top
    stories: [
      { h: 'GERMANY SENDS MORE IRIS-T MISSILES', s: 'BERLIN SUMMONS ENVOY AFTER EMBASSY HIT - REUTERS' },
      { h: 'MOSCOW SUMMONS UK AND FRENCH ENVOYS', s: "KREMLIN PROTESTS 'FAKE' TRANSCRIPT - REUTERS" },
      { h: 'ZELENSKYY URGES FASTER F-16 DELIVERY', s: 'KYIV PRESSES ALLIES FOR FASTER JETS - UATV' },
      { h: 'ESTONIA CLOSES BORDER WITH RUSSIA', s: 'TALLINN CITES SABOTAGE AND ARSON PLOTS - REUTERS' },
    ],
  },
  {
    name: 'MIDDLE EAST',
    color: [139, 26, 26],
    stories: [
      { h: 'HEAVIEST HORMUZ FIGHTING SINCE SUMMER', s: 'IRAN HITS 15+ SHIPS; 163 VESSELS TURNED AWAY - NYT' },
      { h: 'LNG CARRIER HIT BY PROJECTILE', s: 'MT GLASGOW STRUCK IN STRAIT OF HORMUZ - UKMTO' },
      { h: 'HOUTHI DEBRIS WOUNDS 4 IN RIYADH', s: 'MISSILE DEBRIS HITS OFFICE TOWER IN RIYADH - AP' },
      { h: '500 TROOPS COULD DEPLOY TO GAZA IN 60 DAYS', s: 'GEN. JEFFERS OUTLINES FORCE PLAN - MILITARY.COM' },
      { h: 'WINTER RAINS FLOOD GAZA TENTS', s: 'DISPLACED FAMILIES SWAMPED AS STORMS HIT - AP' },
    ],
  },
  {
    name: 'ASIA-PACIFIC',
    color: [26, 107, 60],
    stories: [
      { h: 'KIM GOES HOME AFTER CHINA STATE VISIT', s: 'KIM MEETS XI, LEAVES CHINA BY TRAIN - REUTERS' },
      { h: 'SENATE GRILLS NVIDIA CHIEF HUANG', s: 'HUANG TESTIFIES ON CHINA CHIP SMUGGLING - AP' },
      { h: "INDIA PASSES WOMEN'S RESERVATION BILLS", s: 'PARLIAMENT APPROVES QUOTA BILLS - REUTERS' },
      { h: 'RUPIAH HITS RECORD LOW', s: 'AT 18,437 PER DOLLAR; BANK INTERVENES - REUTERS' },
      { h: 'STRONGEST EL NINO ON RECORD', s: 'WMO: EVENT TO LAST UNTIL MARCH 2027 - WMO' },
    ],
  },
  {
    name: 'AFRICA',
    color: [178, 106, 0],
    stories: [
      { h: 'UAE QUITS SUDAN PEACE QUAD', s: 'KHARTOUM WELCOMES EXIT FROM QUAD - REUTERS' },
      { h: 'UN SEEKS $2.8B FOR HORN HUNGER', s: 'AID APPEAL AS DROUGHT BITES ACROSS REGION - UN' },
      { h: '200+ MIGRANTS MISSING OFF SENEGAL', s: 'BOAT FEARED LOST AT SEA IN ATLANTIC CROSSING - AP' },
      { h: 'BOKO HARAM RECRUITS ON TIKTOK', s: 'ISWAP USES TIKTOK, TELEGRAM TO RECRUIT - GNET' },
      { h: "HAKIMI, CHAWINGA ARE AFRICA'S BEST", s: "MOROCCO, MALAWI STARS ARE 2026'S BEST - CAF" },
    ],
  },
  {
    name: 'AMERICAS',
    color: [91, 45, 142],
    stories: [
      { h: 'NYC TO BAN FAST E-BIKES', s: 'CITY ACTS AFTER FATAL E-BIKE CRASHES - AP' },
      { h: 'CARAVANS HEAD NORTH AFTER MIDTERMS', s: 'US WARNS MIGRANTS NOT TO COME - AZCENTRAL' },
      { h: 'TRUMP WEIGHS TROOPS FOR CUBA', s: '101ST AIRBORNE MULLED AS CUBA STRIKES GO ON - ABC' },
      { h: 'HEGSETH IN CARACAS: VENEZUELA IS PARTNER', s: 'HEGSETH CALLS CARACAS A SECURITY PARTNER - AP' },
      { h: 'DEMOCRAT FLIPS MINNESOTA HOUSE SEAT', s: 'JAKE JOHNSON WINS AFTER RECOUNT - CBS' },
    ],
  },
  {
    name: 'OCEANIA',
    color: [14, 124, 123],
    stories: [
      { h: 'SYDNEY SWELTERS AT 39-40C', s: 'FIRST BIG HEATWAVE OF BUSHFIRE SEASON - REUTERS' },
      { h: 'FIBA U15 OCEANIA SEMIS SET', s: 'AUSTRALIA V FIJI, NZ V SAMOA IN AUCKLAND - FIBA' },
      { h: 'NZ COALITION TALKS STALLED', s: '48% BACK A SECOND ELECTION AS TALKS DRAG ON - RNZ' },
      { h: 'VANUATU EYES DEEP-SEA MINING CHECK', s: 'PACIFIC NATION SEEKS TUNA FISHERY IMPACT STUDY - AP' },
      { h: 'WOOLWORTHS MISLED SHOPPERS', s: 'COURT RULES FAKE DISCOUNTS BROKE CONSUMER LAW - AP' },
    ],
  },
];

// ---- layout ----
function drawPage(cv: Canvas): void {
  // Page border.
  cv.rect(0, 0, W, 4, RULE);
  cv.rect(0, H - 4, W, 4, RULE);
  cv.rect(0, 0, 4, H, RULE);
  cv.rect(W - 4, 0, 4, H, RULE);

  // Masthead.
  cv.centered('THE WORLD', 12, 9, INK, true);
  cv.hline(120, 86, 784, RULE, 2);
  cv.centered('FRIDAY, 4 DECEMBER 2026', 96, 3, INK, true);
  cv.centered('30 SOURCED STORIES FROM ALL SIX CONTINENTS', 122, 2, GREY);
  cv.hline(16, 146, W - 32, RULE, 3);
  cv.hline(16, 151, W - 32, RULE, 1);

  // Lead story: Kyiv (Europe's fifth story, given the top slot).
  let y = 164;
  cv.rect(16, y, 132, 22, RED);
  cv.text('TOP STORY', 26, y + 4, 2, WHITE, true);
  y += 30;
  cv.text(LEAD.h, 16, y, 3, INK, true);
  y += 30;
  cv.text(LEAD.s, 16, y, 2, INK);
  y += 26;
  cv.hline(16, y, W - 32, RULE, 2);

  // Six sections: 3 columns x 2 rows.
  const colW = 320;
  const colX = [16, 352, 688];
  const rowY = [254, 618];
  const rowH = 360;
  const headerH = 30;
  const maxChars = 26; // 320 - 2*8 padding, scale 2 -> 12 px per char
  for (let i = 0; i < SECTIONS.length; i++) {
    const sec = SECTIONS[i]!;
    const x = colX[i % 3]!;
    const top = rowY[Math.floor(i / 3)]!;
    // Section header bar.
    cv.rect(x, top, colW, headerH, sec.color);
    cv.text(`${sec.name}  *  ${sec.headerCount ?? sec.stories.length} STORIES`, x + 10, top + 8, 2, WHITE, true);
    // Stories, evenly spaced in the remaining height.
    const inner = rowH - headerH;
    const slot = inner / sec.stories.length;
    sec.stories.forEach((st, j) => {
      const sy = top + headerH + Math.floor(j * slot) + 3;
      const hLines = wrap(st.h, maxChars);
      const sLines = wrap(st.s, maxChars);
      if (hLines.length > 2 || sLines.length > 2) {
        console.error(`OVERFLOW ${sec.name} story ${j + 1}: ${hLines.length} headline / ${sLines.length} summary lines`);
      }
      let ly = sy;
      for (const line of hLines) {
        cv.text(line, x + 8, ly, 2, INK, true);
        ly += 15;
      }
      ly += 3;
      for (const line of sLines) {
        cv.text(line, x + 8, ly, 2, GREY);
        ly += 15;
      }
      // Divider between stories.
      if (j < sec.stories.length - 1) {
        cv.hline(x + 8, top + headerH + Math.floor((j + 1) * slot) - 1, colW - 16, [200, 192, 172], 1);
      }
    });
    // Vertical rules between columns.
    if (i % 3 < 2) cv.vline(x + colW + 8, top, rowH, [200, 192, 172], 1);
  }

  // Footer.
  cv.hline(16, 986, W - 32, RULE, 2);
  cv.centered('30 SOURCED STORIES  -  ALL 6 CONTINENTS  -  FRIDAY, 4 DECEMBER 2026', 998, 2, INK, true);
}

function main(): void {
  const total = 1 + SECTIONS.reduce((n, s) => n + s.stories.length, 0);
  if (total !== 30) throw new Error(`expected 30 stories, have ${total}`);
  const cv = new Canvas();
  drawPage(cv);
  const png = encodePNG(cv);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  mkdirSync(outDir, { recursive: true });
  const out = join(outDir, 'entry.png');
  writeFileSync(out, png);
  console.log(`wrote ${out}: ${png.length} bytes, ${W}x${H}, ${total} stories`);
  if (png.length > 1048576) console.error('OVER 1 MiB!');
}

main();
