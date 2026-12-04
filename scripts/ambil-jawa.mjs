// Mengambil poligon daratan Jawa, Madura, dan pulau sekitarnya dari Natural Earth 10m (world-atlas),
// disederhanakan secukupnya supaya ringan tapi garis pantai sekitar Surabaya tetap akurat.
// Jalankan: node scripts/ambil-jawa.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { feature } from 'topojson-client'

const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-10m.json', 'utf8'))
const darat = feature(topo, topo.objects.land)
const kotak = [110, -9.2, 116.2, -6.4] // barat, selatan, timur, utara
const JARAK_MIN = 0.006 // derajat (±650 m): titik yang lebih rapat dari ini dibuang

const poligon = []
for (const f of darat.features) {
  const daftar = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const p of daftar) {
    const luar = p[0]
    const xs = luar.map((c) => c[0])
    const ys = luar.map((c) => c[1])
    const cocok = Math.max(...xs) >= kotak[0] && Math.min(...xs) <= kotak[2] && Math.max(...ys) >= kotak[1] && Math.min(...ys) <= kotak[3]
    // buang benua besar yang kebetulan ikut karena bentangnya lebar, dan pulau sangat kecil
    if (!cocok || Math.max(...xs) - Math.min(...xs) > 20 || luar.length < 8) continue
    poligon.push(
      p.map((cincin) => {
        const hasil = []
        for (const [x, y] of cincin) {
          const t = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]
          const akhir = hasil[hasil.length - 1]
          if (!akhir || Math.hypot(t[0] - akhir[0], t[1] - akhir[1]) >= JARAK_MIN) hasil.push(t)
        }
        if (hasil[0][0] !== hasil[hasil.length - 1][0] || hasil[0][1] !== hasil[hasil.length - 1][1]) hasil.push(hasil[0])
        return hasil
      })
    )
  }
}

const hasil = { type: 'Feature', properties: { sumber: 'Natural Earth 10m via world-atlas' }, geometry: { type: 'MultiPolygon', coordinates: poligon } }
writeFileSync('src/data/jawa-detail.json', JSON.stringify(hasil))
console.log('poligon:', poligon.length, 'ukuran:', Math.round(JSON.stringify(hasil).length / 1024) + ' KB')
