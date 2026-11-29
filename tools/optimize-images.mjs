// Turns source images (assets-src/, not shipped) into small WebP files in public/img.
// Run: node tools/optimize-images.mjs   (safe to run again)
import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../assets-src/', import.meta.url));
const OUT = fileURLToPath(new URL('../public/img/', import.meta.url));

async function screenshots() {
  for (const f of await readdir(join(SRC, 'nixura'))) {
    if (!f.endsWith('.png')) continue;
    const out = join(OUT, 'nixura', f.replace(/\.png$/, '.webp'));
    const width = f === 'icon.png' ? 192 : 600;
    await sharp(join(SRC, 'nixura', f)).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
    console.log('wrote', out, (await stat(out)).size, 'bytes');
    if (f !== 'icon.png') {
      // Small version for phones and gallery thumbnails (used through srcset).
      await sharp(join(SRC, 'nixura', f)).resize({ width: 300 }).webp({ quality: 80 }).toFile(out.replace(/\.webp$/, '-300.webp'));
    }
  }
}

/**
 * Removes the plain white studio background from the portrait: flood-fills from the image edges
 * through near-white, low-saturation pixels, with a soft edge so hair does not look cut out.
 */
async function portrait() {
  const { data, info } = await sharp(join(SRC, 'me', 'adham-original.png'))
    .resize(900, 900).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const whiteness = (i) => {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const min = Math.min(r, g, b), max = Math.max(r, g, b);
    return max - min > 28 ? 0 : Math.max(0, Math.min(1, (min - 200) / 45));
  };
  const bg = new Float32Array(w * h);
  const seen = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop();
    if (seen[p]) continue;
    seen[p] = 1;
    const wv = whiteness(p * 4);
    if (wv <= 0.15) continue;
    bg[p] = wv;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < w - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - w);
    if (y < h - 1) stack.push(p + w);
  }
  for (let p = 0; p < w * h; p++) data[p * 4 + 3] = Math.round(255 * (1 - bg[p]));
  const cut = sharp(data, { raw: { width: w, height: h, channels: 4 } });
  await cut.clone().resize(720, 720).webp({ quality: 86, alphaQuality: 90 }).toFile(join(OUT, 'me', 'adham.webp'));
  await cut.clone().resize(400, 400).webp({ quality: 84, alphaQuality: 90 }).toFile(join(OUT, 'me', 'adham-400.webp'));
  console.log('wrote portrait');
}

await screenshots();
await portrait();
