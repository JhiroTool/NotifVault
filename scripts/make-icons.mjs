#!/usr/bin/env node
/**
 * Generates the small PNG icons that the Android app and the Expo demo need.
 * Existing files are left alone, so real artwork is never overwritten.
 *
 * Run from the repo root: node scripts/make-icons.mjs
 */
import { deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const ACCENT = [0x2e, 0x6b, 0x62]; // accent green from src/theme.ts
const ACCENT_SOFT = [0xe1, 0xed, 0xea]; // soft accent for the demo background
const WHITE = [0xff, 0xff, 0xff];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) {
    c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, pixel) {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);
  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y);
      const i = y * stride + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type: RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function distanceToSegment(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(
    0,
    Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
}

/** kind: rounded | circle | foreground | background | mono */
function makeIcon(size, kind) {
  const half = 0.5 - 0.07; // icon covers 86% of the canvas
  const corner = 0.22;
  const stroke = 0.085;

  const inShape = (u, v) => {
    const ax = Math.abs(u - 0.5);
    const ay = Math.abs(v - 0.5);
    if (kind === 'circle') {
      return Math.hypot(ax, ay) <= half;
    }
    if (ax > half || ay > half) {
      return false;
    }
    const qx = ax - (half - corner);
    const qy = ay - (half - corner);
    return qx <= 0 || qy <= 0 || Math.hypot(qx, qy) <= corner;
  };

  // A calm white "V" mark.
  const onMark = (u, v) =>
    distanceToSegment(u, v, 0.31, 0.33, 0.5, 0.69) <= stroke / 2 ||
    distanceToSegment(u, v, 0.5, 0.69, 0.69, 0.33) <= stroke / 2;

  const pixel = (x, y) => {
    const u = (x + 0.5) / size;
    const v = (y + 0.5) / size;

    if (kind === 'foreground' || kind === 'mono') {
      return onMark(u, v) ? [...WHITE, 255] : [0, 0, 0, 0];
    }
    if (kind === 'background') {
      return [...ACCENT_SOFT, 255];
    }
    if (!inShape(u, v)) {
      return [0, 0, 0, 0];
    }
    if (onMark(u, v)) {
      return [...WHITE, 255];
    }
    return [...ACCENT, 255];
  };

  return encodePng(size, pixel);
}

function writeIfMissing(relativePath, data) {
  const target = join(ROOT, relativePath);
  if (existsSync(target)) {
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
  console.log(`created ${relativePath}`);
}

// Android launcher icons (one file per density).
const DENSITIES = [
  ['mdpi', 48],
  ['hdpi', 72],
  ['xhdpi', 96],
  ['xxhdpi', 144],
  ['xxxhdpi', 192],
];

for (const [density, size] of DENSITIES) {
  const dir = `android/app/src/main/res/mipmap-${density}`;
  writeIfMissing(`${dir}/ic_launcher.png`, makeIcon(size, 'rounded'));
  writeIfMissing(`${dir}/ic_launcher_round.png`, makeIcon(size, 'circle'));
}

// Expo Go demo icons.
writeIfMissing('expo-demo/assets/icon.png', makeIcon(1024, 'rounded'));
writeIfMissing('expo-demo/assets/splash-icon.png', makeIcon(512, 'rounded'));
writeIfMissing('expo-demo/assets/favicon.png', makeIcon(48, 'rounded'));
writeIfMissing('expo-demo/assets/android-icon-foreground.png', makeIcon(432, 'foreground'));
writeIfMissing('expo-demo/assets/android-icon-background.png', makeIcon(432, 'background'));
writeIfMissing('expo-demo/assets/android-icon-monochrome.png', makeIcon(432, 'mono'));

console.log('icons ready');
