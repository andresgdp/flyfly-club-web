// Dimensional photo: the scene leans toward the pointer; layers sit at
// different depths (CSS translateZ) so the subject rises out of the frame.
export function mountTilt(scene: HTMLElement, host: HTMLElement, { maxY = 11, maxX = 7 } = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const tick = () => {
    x += (tx - x) * 0.08; y += (ty - y) * 0.08;
    scene.style.setProperty('--ry', `${(x * maxY).toFixed(2)}deg`);
    scene.style.setProperty('--rx', `${(-y * maxX).toFixed(2)}deg`);
    scene.style.setProperty('--px', `${(50 + x * 40).toFixed(1)}%`);
    scene.style.setProperty('--py', `${(50 + y * 40).toFixed(1)}%`);
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
  };
  host.addEventListener('pointermove', (e) => {
    const r = scene.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, ((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2))));
    ty = Math.max(-1, Math.min(1, ((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2))));
    if (!raf) raf = requestAnimationFrame(tick);
  });
  host.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
}
