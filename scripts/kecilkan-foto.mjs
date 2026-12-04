// Mengecilkan foto di public/img: lebar maks 1200px, JPEG kualitas 78 (mozjpeg).
// Jalankan: node scripts/kecilkan-foto.mjs nilai-guyub.jpg nilai-resik.jpg ...
import sharp from 'sharp'
import { readFile, writeFile, stat } from 'node:fs/promises'

for (const nama of process.argv.slice(2)) {
  const path = `public/img/${nama}`
  const asli = await readFile(path)
  const hasil = await sharp(asli)
    .resize({ width: 1200, withoutEnlargement: true })
    .jpeg({ quality: 78, mozjpeg: true, progressive: true })
    .toBuffer()
  if (hasil.length < asli.length) await writeFile(path, hasil)
  const s = await stat(path)
  console.log(`${nama}: ${Math.round(asli.length / 1024)} KB -> ${Math.round(s.size / 1024)} KB`)
}
