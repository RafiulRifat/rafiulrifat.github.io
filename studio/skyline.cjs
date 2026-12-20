// Deterministic dusk over Dhaka. Run node studio/skyline.cjs and repeat with --night.
const fs = require("node:fs"),
  zlib = require("node:zlib");
const w = 640,
  h = 340,
  p = Buffer.alloc((w * 3 + 1) * h);
let seed = 595;
function rnd(n) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed * n) / 2147483647);
}
const colors = {};
function rgb(c) {
  return Array.isArray(c)
    ? c
    : (colors[c] ?? (colors[c] = c.match(/../g).map((x) => parseInt(x, 16))));
}
function mix(c, d, t) {
  return rgb(c).map((x, i) => Math.round(x + (rgb(d)[i] - x) * Math.max(0, Math.min(1, t))));
}
function dot(x, y, c) {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || x >= w || y < 0 || y >= h) return;
  let i = (w * 3 + 1) * y + x * 3 + 1;
  let a = rgb(c);
  p[i] = a[0];
  p[i + 1] = a[1];
  p[i + 2] = a[2];
}
function rect(x, y, b, a, c) {
  for (let v = 0; v < a; v++) for (let u = 0; u < b; u++) dot(x + u, y + v, c);
}
function disk(x, y, r, c) {
  for (let v = -r; v <= r; v++) {
    let a = Math.floor(Math.sqrt(r * r - v * v));
    rect(x - a, y + v, a * 2 + 1, 1, c);
  }
}
function line(x, y, X, Y, c, b = 1) {
  let n = Math.max(Math.abs(X - x), Math.abs(Y - y), 1);
  for (let i = 0; i <= n; i++)
    rect(Math.round(x + (i * (X - x)) / n), Math.round(y + (i * (Y - y)) / n), b, b, c);
}
const night = process.argv.includes("--night");
const stops = night
  ? [
      [0, "090e1d"],
      [60, "171d46"],
      [143, "31487e"],
      [210, "4a82a5"],
      [340, "0d182d"],
    ]
  : [
      [0, "0c1226"],
      [55, "282854"],
      [119, "765488"],
      [153, "c87089"],
      [188, "fc9976"],
      [209, "ffbb75"],
      [248, "453966"],
      [340, "10152d"],
    ];
for (let y = 0; y < h; y++) {
  const i = stops.findIndex((s) => s[0] > y),
    [k, c] = stops[i - 1],
    [d, a] = stops[i];
  const base = mix(c, a, (y - k) / (d - k));
  for (let x = 0; x < w; x++) {
    let r = Math.hypot(x - 483, (y - 162) * 1.06);
    dot(x, y, mix(base, night ? "9fddef" : "ff9259", Math.max(0, 1 - r / 135) ** 2 * 0.91));
  }
}
for (let i = 0; i < 260; i++) {
  let x = rnd(w),
    y = rnd(134);
  dot(x, y, ["6c668d", "878ab5", "c5b4bf", "ffe5c6"][rnd(4)]);
}
for (let [x, y] of [
  [380, 61],
  [444, 95],
  [574, 52],
  [308, 100],
  [539, 78],
  [233, 46],
]) {
  rect(x - 1, y, 3, 1, "ccb7ce");
  rect(x, y - 2, 1, 5, "d1d1ef");
  dot(x, y, "fff7d2");
}
function cloud(x, y, len, scale, col, edge) {
  if (night) {
    col = "304779";
    edge = "5570a0";
  }
  for (let t = 0; t < len; t++) {
    let a = Math.sin((t / len) * Math.PI),
      v = Math.round(
        a * (scale + scale * 0.42 * Math.sin(t / 9) + scale * 0.22 * Math.cos(t / 3) + rnd(2)),
      );
    if (v > 0) {
      rect(x + t, y - v, 1, v, col);
      if (rnd(5)) dot(x + t, y - 1, edge);
    }
  }
  for (let i = 0; i < 10; i++)
    rect(x + rnd(len) - 5, y + rnd(7), rnd(len / 4) + 2, 1, i % 4 ? col : edge);
}
cloud(237, 107, 143, 12, "473e74", "966187");
cloud(290, 137, 112, 8, "755184", "cb728a");
cloud(548, 105, 136, 14, "493c71", "90618a");
cloud(514, 125, 94, 6, "73517e", "d67b86");
cloud(337, 160, 82, 5, "ab5e83", "fb957b");
if (night) {
  for (let i = 0; i < 100; i++) dot(rnd(640), rnd(160), "fff6ef");
  for (let y = 95; y <= 151; y++)
    for (let x = 455; x <= 511; x++) {
      if (Math.hypot(x - 483, y - 123) <= 28 && Math.hypot(x - 494, y - 114) > 25)
        dot(x, y, "fff9d3");
    }
} else {
  disk(483, 162, 39, "ffda90");
  disk(483, 162, 37, "ffedb6");
  for (let i = 0; i < 18; i++) {
    let y = 158 + rnd(41);
    rect(435 + rnd(80), y, 5 + rnd(32), 1, y < 176 ? "ffd292" : "ffb673");
  }
}
cloud(502, 177, 82, 4, "ef8977", "ffb677");
cloud(386, 174, 76, 3, "ef8977", "ffac74");
for (let [x, y] of [
  [427, 114],
  [417, 109],
  [412, 123],
  [401, 116],
  [528, 143],
]) {
  line(x - 3, y - 1, x, y + 1, "322742");
  line(x, y + 1, x + 2, y - 2, "322742");
}
const dark = "090e1d";
function block(x, y, b, end, c, face, light, step = 4) {
  rect(x, y, b, end - y, c);
  rect(x, y, Math.floor(b * 0.26), end - y, face);
  rect(x, y, b, 1, face);
  if (rnd(3)) {
    rect(x + 2, y - 3, Math.ceil(b * 0.42), 3, c);
    rect(x + 3, y - 3, Math.ceil(b * 0.32), 1, face);
  }
  if (rnd(3) === 0) {
    let l = rnd(11) + 5;
    rect(x + b - 3, y - l, 1, l, c);
    dot(x + b - 3, y - l, "fa7680");
  }
  for (let i = x + 2; i < x + b - 2; i += step)
    for (let j = y + 3; j < end - 2; j += step + 1)
      if (rnd(9) < 4) rect(i, j, step - 2, rnd(2) + 1, light[rnd(light.length)]);
}
for (let l = 0; l < 3; l++) {
  const [c, f, lights] = [
    ["865173", "b36579", ["efa187", "cb7387"]],
    ["49385e", "75486c", ["aa607b", "f2957b", "ffcb91"]],
    ["222344", "36305a", ["574371", "536096", "fa9c74", "ffda8e", "c06572"]],
  ][l];
  for (let x = 150; x < w; ) {
    let b = 6 + rnd(13) + l * 3;
    let y = 193 + 14 * l + rnd(22) - Math.floor((Math.abs(x - 483) * rnd(26)) / 130);
    block(x, y, b, 256, c, f, lights, l < 2 ? 3 : 4);
    x += b - 1;
  }
}
const win = ["5868a2", "fac980", "8d607d", "463964", "f7926b", "403361"];
block(363, 162, 23, 255, "262346", "51355c", win);
block(367, 151, 13, 164, "272548", "483858", win);
block(389, 186, 19, 256, "191e3c", "363359", win);
block(554, 144, 24, 257, "232344", "443058", win);
block(559, 139, 13, 145, "282645", "473557", win);
rect(564, 120, 1, 20, "242541");
dot(564, 119, "ff8474");
for (let i = 0; i < 4; i++) rect(556 + i * 5, 149, 1, 43, "835376");
block(583, 168, 31, 262, "191b38", "303055", win);
block(300, 166, 25, 260, "141b37", "32294c", win);
function dome(x, y, r) {
  let c = "171b37";
  disk(x, y, r, c);
  rect(x - r, y, 2 * r + 1, 258 - y, c);
  line(x, y - r - 9, x, y, c);
  for (let i = -r + 3; i < r - 1; i += 4) rect(x + i, y + 3, 2, 5, "e79c6c");
}
dome(434, 209, 10);
dome(418, 214, 5);
dome(450, 214, 5);
for (let x of [411, 456]) {
  rect(x - 2, 193, 5, 64, "181c38");
  rect(x - 3, 190, 7, 4, "151a34");
  disk(x, 189, 2, "171a31");
  rect(x, 182, 1, 8, "171a31");
  rect(x - 1, 195, 2, 4, "ffb475");
}
for (let x = 200; x < 660; ) {
  let b = rnd(32) + 18;
  block(
    x,
    221 + rnd(25),
    b,
    271,
    "11172f",
    "242345",
    ["295073", "764060", "ffae73", "8873ab", "6c4981"],
    5,
  );
  x += b;
}
for (let i = 0; i < 550; i++) {
  let x = rnd(450) + 190,
    y = 254 + rnd(17);
  rect(x, y, 1 + rnd(3), 1, ["ff945d", "edbe90", "5c6196", "b9667c"][rnd(4)]);
}
// Rooftops, potted plants, overhead lines and a watchful cat.
for (let x = 0; x < 660; x += 45) {
  rect(x, 256, 46, 2, "0a1022");
  rect(x + 3, 258, 2, 30, "0a1022");
  rect(x + 5, 258, 1, 30, "3c2c50");
}
rect(0, 280, w, 60, dark);
rect(0, 278, w, 2, "382d4c");
rect(453, 271, 187, 6, "18152a");
rect(453, 270, 187, 1, "e67f68");
rect(459, 277, 181, 45, "0a1021");
rect(460, 279, 180, 2, "221d35");
rect(460, 279, 3, 23, "332337");
for (let i = 0; i < 40; i++) rect(458 + rnd(180), 272 + rnd(4), 1 + rnd(9), 1, "34213a");
for (let i = 0; i < 2; i++) {
  let x = 605 + i * 11;
  rect(x, 76 + i * 14, i ? 3 : 6, 205, "0d1226");
  rect(x, 76 + i * 14, 1, 198, "60405b");
  for (let k = 0; k < 3; k++) {
    rect(x - 14, 85 + k * 15, 34, 3, "10132b");
    for (let g = -12; g <= 16; g += 14) rect(x + g, 81 + k * 15, 3, 6, "13142c");
  }
}
for (const [x0, y0, x1, y1, hang] of [
  [391, -3, 595, 82, 37],
  [457, -4, 609, 96, 15],
  [494, -2, 621, 82, 12],
  [593, 82, 665, 50, 11],
  [591, 113, 655, 91, 12],
  [604, 116, 663, 104, 18],
]) {
  for (let x = x0; x < x1; x++) {
    let a = (x - x0) / (x1 - x0);
    dot(x, y0 + (y1 - y0) * a + hang * 4 * a * (1 - a), "13162c");
  }
}
function bush(x, y) {
  for (let i = 0; i < 20; i++) {
    let dx = rnd(43) - 21,
      dy = rnd(42);
    line(x, y, x + dx, y - dy, "090f1e");
    for (let j = 0; j < 7; j++)
      disk(x + dx + rnd(10) - 4, y - dy + rnd(11) - 4, rnd(4) + 1, rnd(6) ? "0a1020" : "131931");
  }
}
for (let x of [300, 337, 345, 624, 640]) bush(x, 278);
for (let x of [532, 557]) {
  line(x, 270, x - 8, 235, "101626");
  for (let i = 0; i < 9; i++) {
    let u = x + rnd(29) - 14;
    line(x, 269, u, 232 + rnd(29), "0b1226", 2);
  }
  rect(x - 7, 256, 14, 14, "101327");
  rect(x - 9, 255, 18, 3, "291e38");
}
let c = "080c19";
disk(494, 261, 9, c);
disk(493, 254, 7, c);
disk(491, 245, 7, c);
line(484, 243, 484, 236, c, 2);
line(485, 236, 490, 242, c, 2);
line(495, 242, 498, 236, c);
rect(497, 236, 2, 10, c);
rect(486, 252, 7, 18, c);
line(485, 237, 485, 241, "ffab75");
line(485, 241, 484, 247, "e58c6a");
line(484, 249, 487, 251, "e58c6a");
line(486, 255, 484, 265, "b45b65");
for (let i = 0; i < 28; i++) disk(500 + Math.floor(12 * Math.sin(i / 13)), 265 + i, 2, c);
for (let i = 0; i < 4; i++)
  rect(0, 298 + i * 6, 640, 7, ["0a0f1e", "0a0f1d", "090f1c", "090f1b"][i]);
if (night)
  for (let y = 135; y < 258; y++)
    for (let x = 0; x < w; x++) {
      let i = y * (w * 3 + 1) + 1 + x * 3;
      if (p[i] < 200) {
        let amount = Math.min(1, (y - 135) / 50);
        p[i] *= 1 - 0.45 * amount;
        p[i + 2] *= 1 + 0.1 * amount;
      }
    }
const bg = "090f1b";
for (let y = 0; y < h; y++)
  for (let x = 0; x < w; x++) {
    let i = (w * 3 + 1) * y + x * 3 + 1;
    let t = Math.min(1, Math.max(0, (x - 94) / (295 - y * 0.035)));
    t = t * t * (3 - 2 * t);
    dot(x, y, mix(bg, [p[i], p[i + 1], p[i + 2]], t * Math.min(1, (h - y) / 33)));
  }
function n(v) {
  let b = Buffer.alloc(4);
  b.writeUInt32BE(v >>> 0);
  return b;
}
function chunk(type, data) {
  let b = Buffer.concat([Buffer.from(type), data]),
    c = -1;
  for (let v of b) {
    c ^= v;
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return Buffer.concat([n(data.length), b, n(c ^ -1)]);
}
fs.writeFileSync(
  __dirname + (night ? "/night.png" : "/skyline.png"),
  Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", Buffer.concat([n(w), n(h), Buffer.from([8, 2, 0, 0, 0])])),
    chunk("IDAT", zlib.deflateSync(p)),
    chunk("IEND", Buffer.alloc(0)),
  ]),
);
