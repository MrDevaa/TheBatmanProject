// Convertit les images JPG/PNG de src/assets en WebP (redimensionnées) puis supprime les originaux.
// Usage : npm run images
import { readdir, rm, stat } from 'node:fs/promises'
import { join, extname } from 'node:path'
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'

sharp.cache(false) // sinon Windows garde le fichier verrouillé

const ROOT = new URL('../src/assets/', import.meta.url)
const MAX_WIDTH = { posters: 600, ennemis: 900, default: 1920 }

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else yield path
  }
}

const root = decodeURIComponent(ROOT.pathname).replace(/^\/([A-Za-z]:)/, '$1')
for await (const file of walk(root)) {
  if (!['.jpg', '.jpeg', '.png'].includes(extname(file).toLowerCase())) continue
  const out = file.replace(/\.(jpe?g|png)$/i, '.webp')
  const width = file.includes('posters')
    ? MAX_WIDTH.posters
    : file.includes('ennemis')
      ? MAX_WIDTH.ennemis
      : MAX_WIDTH.default
  await sharp(await readFile(file))
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out)
  const [before, after] = [(await stat(file)).size, (await stat(out)).size]
  console.log(
    `${file.slice(root.length)}  ${(before / 1024).toFixed(0)} Ko -> ${(after / 1024).toFixed(0)} Ko`,
  )
  await rm(file)
}
