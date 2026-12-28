// Silueta de los continentes para el globo (public/atlas/views/land.json). Solo hace
// falta repetirlo si se cambia el detalle: npm pack world-atlas@2 y después
//   node scripts/build-globe-land.mjs <carpeta>/land-50m.json
// Datos: Natural Earth, dominio público.
import fs from 'node:fs';
const DETAIL = .07, SMALLEST = .12, SCALE = 100;
const topo = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const { scale, translate } = topo.transform;
const arcs = topo.arcs.map(arc => { let x = 0, y = 0; return arc.map(([dx, dy]) => { x += dx; y += dy; return [x * scale[0] + translate[0], y * scale[1] + translate[1]]; }); });
const ringOf = indexes => indexes.flatMap((index, i) => { const arc = index < 0 ? [...arcs[~index]].reverse() : arcs[index]; return i ? arc.slice(1) : arc; });
function simplify(points) {
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(), [ax, ay] = points[a], [bx, by] = points[b], length = Math.hypot(bx - ax, by - ay);
    let far = 0, at = 0;
    for (let i = a + 1; i < b; i++) {
      const [x, y] = points[i], d = length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
      if (d > far) { far = d; at = i; }
    }
    if (far > DETAIL) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  return points.filter((_, i) => keep[i]);
}
const polygons = topo.objects.land.geometries.flatMap(item => item.type === 'Polygon' ? [item.arcs] : item.arcs);
const rings = [];
for (const polygon of polygons) for (const indexes of polygon) {
  const ring = ringOf(indexes), xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
  if ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) < SMALLEST) continue;
  const kept = simplify(ring);
  if (kept.length < 5) continue;
  // Diferencias en centésimas de grado: ocupa la mitad.
  let x = 0, y = 0; rings.push(kept.flatMap(([lon, lat]) => { const a = Math.round(lon * SCALE), b = Math.round(lat * SCALE), out = [a - x, b - y]; x = a; y = b; return out; }));
}
const out = new URL('../public/atlas/views/land.json', import.meta.url);
fs.writeFileSync(out, JSON.stringify({ source: 'Natural Earth (public domain)', scale: SCALE, rings }));
console.log(rings.length, 'contornos,', rings.reduce((n, r) => n + r.length / 2, 0), 'puntos,', Math.round(fs.statSync(out).size / 1024), 'KB');
