// Génère l'image de partage (réseaux sociaux) : public/og-image.png, 1200 x 630.
// Usage : node scripts/og-image.mjs
import sharp from 'sharp'

const bat =
  'M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z'

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="50%" cy="42%" r="55%">
      <stop offset="0" stop-color="#e3130f" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#080808" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#080808"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <path d="${bat}" fill="#ffffff" transform="translate(472 120) scale(4)"/>
  <text x="600" y="420" text-anchor="middle" fill="#ffffff" font-family="Arial, Helvetica, sans-serif"
        font-size="64" font-weight="300" letter-spacing="22">THE BATMAN</text>
  <text x="600" y="480" text-anchor="middle" fill="#8a8a93" font-family="Arial, Helvetica, sans-serif"
        font-size="18" letter-spacing="9">GOTHAM CITY · LE SITE DE FAN</text>
  <line x1="540" y1="540" x2="660" y2="540" stroke="#e3130f" stroke-width="2"/>
</svg>`

await sharp(Buffer.from(svg)).png().toFile('public/og-image.png')
console.log('public/og-image.png créé')
