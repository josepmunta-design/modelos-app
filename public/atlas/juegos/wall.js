// El muro de la portada: todos los retratos a oscuras y una luz que los recorre.
// Los encendidos se quedan en color. El muro da la vuelta entero y pasa despacio de lado,
// así los retratos se ven grandes aunque sean muchos. Un solo mosaico, un solo lienzo.
export function createWall(canvas, { url, columns, count, level, calm, onLook, onPick }) {
  const context = canvas.getContext('2d'), image = new Image();
  let cells = [], round = 1, shift = 0, last = 0, width = 0, height = 0, dark = null, frame = 0, look = -1, moved = -1e9, light = { x: .72, y: .4 }, aim = { x: .72, y: .4 }, alive = true, seen = true, touched = 0;
  function layout() {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    width = box.width; height = box.height; if (!width || !height) return;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr); context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wish = Math.max(122, Math.min(216, width / 7.6)), rows = Math.max(1, Math.round(height / wish * 16 / 9)), high = height / rows; cells = [];
    round = Math.max(width + wish, Math.ceil(count / rows) * high * 16 / 9);
    // Las filas se reparten los retratos para que no sobre ninguno ni quede un hueco.
    for (let r = 0, i = 0; r < rows; r++) { const n = Math.round(count * (r + 1) / rows) - i, wide = round / n; for (let c = 0; c < n; c++, i++) cells.push({ x: (c + r * .37 % 1) * wide, y: r * high, w: wide, h: high }); }
  }
  function shade() {
    dark = document.createElement('canvas'); dark.width = image.width; dark.height = image.height;
    const paint = dark.getContext('2d'); if ('filter' in paint) paint.filter = 'grayscale(1) brightness(.75)'; paint.drawImage(image, 0, 0);
  }
  // Dónde cae ahora cada retrato, contando la vuelta.
  const left = cell => { const x = (cell.x - shift) % round; return x < -cell.w ? x + round : x > round - cell.w ? x - round : x; };
  function draw() {
    const tw = image.width / columns, th = tw * 9 / 16, reach = Math.max(190, Math.min(width, 1700) * .29), lx = light.x * width, ly = light.y * height;
    context.fillStyle = '#0c0a0d'; context.fillRect(0, 0, width, height);
    let best = -1, near = Infinity;
    cells.forEach((cell, i) => {
      const x = left(cell); if (x > width || x + cell.w < 0) return;
      const far = Math.hypot(x + cell.w / 2 - lx, cell.y + cell.h / 2 - ly), glow = Math.max(0, 1 - far / reach) ** 1.4, on = level(i);
      if (far < near) { near = far; best = i; }
      const ratio = cell.w / cell.h, sw = Math.min(tw, th * ratio), sh = sw / ratio, sx = i % columns * tw + (tw - sw) / 2, sy = Math.floor(i / columns) * th + (th - sh) * .2;
      const paint = (source, alpha) => { context.globalAlpha = alpha; context.drawImage(source, sx, sy, sw, sh, x + .75, cell.y + .75, cell.w - 1.5, cell.h - 1.5); };
      if (!on) paint(dark, .36 + glow * .3);
      const colour = Math.max([0, .5, .74, 1][on], glow * .95); if (colour > .02) paint(image, colour);
    });
    context.globalAlpha = 1;
    if (best !== look) { look = best; onLook(near < reach ? best : -1); }
  }
  function tick(now) {
    if (!alive) return;
    frame = requestAnimationFrame(tick);
    if (!seen) return;
    // Sin ratón, la luz pasea sola por la mitad derecha.
    if (now - moved > 2600) { const t = now / 1000; aim = width < 760 ? { x: .5 + Math.sin(t * .31) * .4, y: .22 + Math.sin(t * .23) * .16 } : { x: .7 + Math.sin(t * .23) * .25, y: .46 + Math.sin(t * .31) * .36 }; }
    shift = (shift + Math.min(60, now - last) * .011) % round; last = now;
    light.x += (aim.x - light.x) * .07; light.y += (aim.y - light.y) * .07;
    if (now - touched > 24) { touched = now; draw(); }
  }
  const at = event => { const box = canvas.getBoundingClientRect(); return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height }; };
  const host = canvas.parentElement;
  const move = event => { if (event.pointerType === 'touch') return; aim = at(event); moved = performance.now(); if (calm.matches && dark) { light = aim; draw(); } };
  const press = event => { if (event.target.closest('a, button')) return; const { x, y } = at(event), i = cells.findIndex(cell => x * width >= left(cell) && x * width < left(cell) + cell.w && y * height >= cell.y && y * height < cell.y + cell.h); if (i >= 0) onPick(i); };
  host.addEventListener('pointermove', move); canvas.addEventListener('click', press);
  const size = new ResizeObserver(() => { layout(); if (dark) draw(); }), view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; });
  image.onload = () => { if (!alive) return; layout(); shade(); draw(); canvas.classList.add('is-ready'); size.observe(canvas); view.observe(canvas); if (!calm.matches) frame = requestAnimationFrame(tick); };
  image.src = url;
  return { stop() { alive = false; cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); host.removeEventListener('pointermove', move); } };
}
