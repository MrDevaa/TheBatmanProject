// Télécharge les portraits du tableau des ennemis depuis Wikimedia Commons (licences libres).
// Pour chaque personnage : la photo principale de l'acteur sur Wikipédia, si sa licence
// est libre (CC BY, CC BY-SA, CC0, domaine public). Recadrée en 3:4 sur le visage, en WebP.
// Écrit aussi src/data/portraitCredits.json (auteur et licence, affichés sur le site).
// Usage : node scripts/fetch-portraits.mjs [slug…]
import { writeFile, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

sharp.cache(false)

const casting = {
  batman: { actor: 'Robert Pattinson', film: 'The Batman (2022)', page: 'Robert_Pattinson' },
  joker: { actor: 'Heath Ledger', film: 'The Dark Knight (2008)', page: 'Heath_Ledger' },
  'harley-quinn': { actor: 'Margot Robbie', film: 'Suicide Squad (2016)', page: 'Margot_Robbie' },
  'poison-ivy': { actor: 'Uma Thurman', film: 'Batman & Robin (1997)', page: 'Uma_Thurman' },
  'ras-al-ghul': { actor: 'Liam Neeson', film: 'Batman Begins (2005)', page: 'Liam_Neeson' },
  bane: { actor: 'Tom Hardy', film: 'The Dark Knight Rises (2012)', page: 'Tom_Hardy' },
  epouvantail: { actor: 'Cillian Murphy', film: 'Batman Begins (2005)', page: 'Cillian_Murphy' },
  pingouin: { actor: 'Colin Farrell', film: 'The Batman (2022)', page: 'Colin_Farrell' },
  'double-face': { actor: 'Aaron Eckhart', film: 'The Dark Knight (2008)', page: 'Aaron_Eckhart' },
  sphinx: { actor: 'Paul Dano', film: 'The Batman (2022)', page: 'Paul_Dano' },
  'mr-freeze': {
    actor: 'Arnold Schwarzenegger',
    film: 'Batman & Robin (1997)',
    page: 'Arnold_Schwarzenegger',
  },
  'killer-croc': {
    actor: 'Adewale Akinnuoye-Agbaje',
    film: 'Suicide Squad (2016)',
    page: 'Adewale_Akinnuoye-Agbaje',
  },
  talia: {
    actor: 'Marion Cotillard',
    film: 'The Dark Knight Rises (2012)',
    page: 'Marion_Cotillard',
    crop: { cx: 0.5, cy: 0.27, size: 0.5 },
  },
  falcone: { actor: 'John Turturro', film: 'The Batman (2022)', page: 'John_Turturro' },
  maroni: { actor: 'Eric Roberts', film: 'The Dark Knight (2008)', page: 'Eric_Roberts' },
  zsasz: {
    actor: 'Tim Booth',
    film: 'Batman Begins (2005)',
    page: 'Tim_Booth',
    crop: { cx: 0.5, cy: 0.3, size: 0.55 },
  },
  nora: { actor: 'Vendela Kirsebom', film: 'Batman & Robin (1997)', page: 'Vendela_Kirsebom' },
}

const headers = { 'User-Agent': 'portrait-fetch-script/1.0 (static site build)' }
const FREE = /^(CC0( 1\.0)?|CC BY(-SA)?( [\d.]+)?|Public domain|PD[\w-]*)$/i
const strip = (html = '') =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))

/** Requête avec nouvelles tentatives si Wikimedia demande de ralentir (429). */
async function get(url, attempt = 0) {
  const res = await fetch(url, { headers })
  if (res.status === 429 && attempt < 5) {
    const wait = Number(res.headers.get('retry-after')) * 1000 || 5000 * (attempt + 1)
    console.log(`  … Wikimedia demande de patienter ${Math.round(wait / 1000)} s`)
    await sleep(wait)
    return get(url, attempt + 1)
  }
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res
}

async function api(host, params) {
  const url = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', ...params })
  return (await get(url)).json()
}

const creditsFile = path('../src/data/portraitCredits.json')
const credits = JSON.parse(await readFile(creditsFile, 'utf8').catch(() => '{}'))
const only = process.argv.slice(2)
const wanted = Object.entries(casting).filter(([slug]) => !only.length || only.includes(slug))

// 1. Image principale de chaque page Wikipédia, en une seule requête
const pages = await api('en.wikipedia.org', {
  action: 'query',
  titles: wanted.map(([, c]) => c.page).join('|'),
  prop: 'pageimages',
  piprop: 'name',
  redirects: '1',
})
const renamed = Object.fromEntries(
  [...(pages.query.normalized ?? []), ...(pages.query.redirects ?? [])].map((n) => [n.from, n.to]),
)
const imageOf = Object.fromEntries(
  Object.values(pages.query.pages).map((p) => [p.title, p.pageimage]),
)
function titleOf(page) {
  let title = page
  while (renamed[title]) title = renamed[title]
  return title
}

// 2. Licence, auteur et adresse de toutes ces images sur Commons, en une requête
const files = wanted.map(([, c]) => imageOf[titleOf(c.page)]).filter(Boolean)
const infos = await api('commons.wikimedia.org', {
  action: 'query',
  titles: files.map((f) => `File:${f}`).join('|'),
  prop: 'imageinfo',
  iiprop: 'url|extmetadata',
  iiurlwidth: '1000',
})
const fileRenamed = Object.fromEntries((infos.query.normalized ?? []).map((n) => [n.from, n.to]))
const infoOf = Object.fromEntries(
  Object.values(infos.query.pages).map((p) => [p.title, p.imageinfo?.[0]]),
)

// 3. Téléchargement, recadrage 3:4 centré sur le sujet, WebP
for (const [slug, cast] of wanted) {
  try {
    const file = imageOf[titleOf(cast.page)]
    if (!file) throw new Error('pas d’image sur la page Wikipédia')
    const ii = infoOf[fileRenamed[`File:${file}`] ?? `File:${file}`]
    if (!ii) throw new Error(`${file} absent de Commons (image non libre)`)
    const meta = ii.extmetadata ?? {}
    const license = strip(meta.LicenseShortName?.value)
    if (!FREE.test(license)) throw new Error(`licence non libre : ${license}`)

    await sleep(1500)
    const input = Buffer.from(await (await get(ii.thumburl ?? ii.url)).arrayBuffer())
    // Photo en pied : on zoome sur le visage (crop = centre et hauteur, en fraction de l'image)
    let image = sharp(input)
    if (cast.crop) {
      const { width: W, height: H } = await image.metadata()
      const height = Math.round(H * cast.crop.size)
      const width = Math.min(W, Math.round(height * 0.75))
      image = sharp(
        await image
          .extract({
            left: Math.max(0, Math.min(W - width, Math.round(W * cast.crop.cx - width / 2))),
            top: Math.max(0, Math.min(H - height, Math.round(H * cast.crop.cy - height / 2))),
            width,
            height,
          })
          .toBuffer(),
      )
    }
    await image
      .resize(600, 800, { fit: 'cover', position: sharp.strategy.attention })
      .webp({ quality: 80 })
      .toFile(path(`../src/assets/ennemis/${slug}.webp`))

    credits[slug] = {
      actor: cast.actor,
      film: cast.film,
      author: strip(meta.Artist?.value) || 'Auteur inconnu',
      license,
      source: ii.descriptionurl,
    }
    console.log(`✓ ${slug.padEnd(13)} ${cast.actor} — ${license} — ${credits[slug].author}`)
  } catch (error) {
    console.log(`✗ ${slug.padEnd(13)} ${cast.actor} : ${error.message}`)
  }
}

await writeFile(creditsFile, JSON.stringify(credits, null, 2) + '\n')
