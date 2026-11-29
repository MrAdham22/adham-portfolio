// Builds public/og.png, the 1200x627 preview LinkedIn/WhatsApp show for the link.
// Run: node tools/make-og.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const P = (p) => fileURLToPath(new URL(p, import.meta.url));
const W = 1200, H = 627;

const bg = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="g1" cx="85%" cy="0%" r="70%"><stop offset="0" stop-color="#862549" stop-opacity=".75"/><stop offset="1" stop-color="#862549" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="0%" cy="100%" r="70%"><stop offset="0" stop-color="#451952" stop-opacity=".9"/><stop offset="1" stop-color="#451952" stop-opacity="0"/></radialGradient>
    <radialGradient id="halo" cx="50%" cy="60%" r="55%"><stop offset="0" stop-color="#f39f5a"/><stop offset=".5" stop-color="#ae445a"/><stop offset="1" stop-color="#451952"/></radialGradient>
    <linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#e8bcb9"/><stop offset=".55" stop-color="#f39f5a"/><stop offset="1" stop-color="#ae445a"/></linearGradient>
    <linearGradient id="btn" x1="0" x2="1"><stop offset="0" stop-color="#ae445a"/><stop offset="1" stop-color="#f39f5a"/></linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="#15132b"/>
  <rect width="100%" height="100%" fill="url(#g1)"/>
  <rect width="100%" height="100%" fill="url(#g2)"/>
  <circle cx="930" cy="330" r="215" fill="url(#halo)"/>
  <circle cx="930" cy="330" r="232" fill="none" stroke="#e8bcb9" stroke-opacity=".3" stroke-dasharray="4 8"/>
  <g font-family="Segoe UI, Arial, sans-serif">
    <text x="72" y="118" fill="#f39f5a" font-size="22" letter-spacing="4" font-weight="600">ANDROID DEVELOPER · KOTLIN · COMPOSE · KMP</text>
    <text x="68" y="236" fill="#f7eeec" font-size="104" font-weight="700" letter-spacing="-3">Adham</text>
    <text x="68" y="338" fill="url(#t)" font-size="104" font-weight="700" letter-spacing="-3">Elgendy</text>
    <text x="72" y="404" fill="#cdbccb" font-size="28">Offline-first apps in English and Arabic,</text>
    <text x="72" y="442" fill="#cdbccb" font-size="28">with AI where it actually helps.</text>
    <rect x="72" y="492" width="330" height="58" rx="29" fill="url(#btn)"/>
    <text x="237" y="529" fill="#fff" font-size="23" font-weight="600" text-anchor="middle">See NixUra and more →</text>
    <text x="430" y="529" fill="#9d8ca3" font-size="21">Alexandria, Egypt</text>
  </g>
</svg>`);

const size = 430;
const mask = Buffer.from(`<svg width="${size}" height="${size}"><path d="M0 0 H${size} V${size / 2} A${size / 2} ${size / 2} 0 0 1 0 ${size / 2} Z" fill="#fff"/></svg>`);
const portrait = await sharp(P('../public/img/me/adham.webp')).resize(size, size).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();

await sharp(bg)
  .composite([{ input: portrait, left: 930 - size / 2, top: 330 - size / 2 + 2 }])
  .png({ compressionLevel: 9 })
  .toFile(P('../public/og.png'));
console.log('wrote public/og.png');
