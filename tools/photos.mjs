// Makes the website photos from the big originals: a full and a small WebP of each.
// npm i --no-save sharp, then: node tools/photos.mjs FOLDER
// Files are named NUMBER-anything.jpg (or png, webp); only the number is used, e.g. 39-pool.jpg becomes public/photos/39.webp and 39-s.webp.
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

const from = process.argv[2]; let n = 0;
for (const f of readdirSync(from).sort()) {
  const id = /^(\d\d)\b.*\.(jpe?g|png|webp)$/i.exec(f)?.[1]; if (!id) continue;
  const photo = () => sharp(`${from}/${f}`).rotate(), { width, height } = await photo().toBuffer({ resolveWithObject: true }).then(r => r.info), tall = height > width;
  await photo().resize({ width: tall ? 1440 : 2400, withoutEnlargement: true }).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(`public/photos/${id}.webp`);
  await photo().resize({ width: tall ? 720 : 960, withoutEnlargement: true }).webp({ quality: 78, effort: 6 }).toFile(`public/photos/${id}-s.webp`); n++;
}
console.log(n, 'photos');
