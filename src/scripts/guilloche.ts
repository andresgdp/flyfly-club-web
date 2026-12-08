// Guilloche terrain: fine security-print lines rendered as a 3D relief that
// swells under the pointer. Raw WebGL, no dependencies. Static frame under
// prefers-reduced-motion; paused when off-screen or the tab is hidden.

const VERT = `
attribute vec2 a;            // x: position along line (0..1), y: line index (0..1)
uniform float uTime;
uniform vec2  uMouse;        // clip space
uniform float uAmp;          // pointer influence 0..1
uniform float uAspect;
varying float vGlow;
varying float vEdge;
void main() {
  float u = a.x, v = a.y;
  float x = (u * 2.0 - 1.0) * 1.08;
  float y = (v * 2.0 - 1.0) * 1.12;
  // guilloche: superposed sines, phase drifts per line
  y += 0.030 * sin(u * 11.0 + v * 7.0 + uTime * 0.16)
     + 0.016 * sin(u * 29.0 - v * 13.0 - uTime * 0.11)
     + 0.010 * sin(u * 53.0 + v * 3.0);
  // terrain relief seen in slight perspective
  float h = 0.045 * sin(u * 4.0 + v * 3.0 + uTime * 0.07) * cos(v * 5.0 - u * 2.0);
  vec2 d = vec2((x - uMouse.x) * uAspect, y - uMouse.y);
  float bump = exp(-dot(d, d) / 0.09) * uAmp;
  y += h + bump * 0.10;               // the relief lifts toward the viewer
  y += (y - uMouse.y) * bump * 0.22;  // lines part around the summit
  float persp = 1.0 + (y * 0.12);
  gl_Position = vec4(x / persp, y, 0.0, 1.0);
  vGlow = bump;
  vEdge = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u);
}`;

const FRAG = `
precision mediump float;
uniform vec3 uInk;
uniform vec3 uHot;
uniform float uBase;
varying float vGlow;
varying float vEdge;
void main() {
  vec3 c = mix(uInk, uHot, clamp(vGlow * 1.4, 0.0, 1.0));
  gl_FragColor = vec4(c, (uBase + vGlow * 0.45) * vEdge);
}`;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function mountGuilloche(canvas: HTMLCanvasElement, host: HTMLElement) {
  const gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false, alpha: true });
  if (!gl) { canvas.dataset.fallback = 'true'; return; }

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.dataset.fallback = 'true'; return; }
  gl.useProgram(prog);

  const LINES = 72, PTS = 260;
  const data = new Float32Array(LINES * PTS * 2);
  for (let l = 0, k = 0; l < LINES; l++)
    for (let p = 0; p < PTS; p++) { data[k++] = p / (PTS - 1); data[k++] = l / (LINES - 1); }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uTime = U('uTime'), uMouse = U('uMouse'), uAmp = U('uAmp'), uAspect = U('uAspect');
  gl.uniform3fv(U('uInk'), hex(canvas.dataset.ink || '#0600ab'));
  gl.uniform3fv(U('uHot'), hex(canvas.dataset.hot || '#d82fc0'));
  const base = parseFloat(canvas.dataset.alpha || '0.2');
  gl.uniform1f(U('uBase'), base);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uAspect, w / Math.max(h, 1));
    if (reduce) draw(0);
  };

  const mouse = { x: 0.35, y: 0.1, tx: 0.35, ty: 0.1, amp: 0.55, tamp: 0.55 };
  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.ty = -(((e.clientY - r.top) / r.height) * 2 - 1);
    mouse.tamp = 1;
  });
  host.addEventListener('pointerleave', () => { mouse.tamp = 0.55; });

  function draw(t: number) {
    gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform1f(uTime, t);
    gl!.uniform2f(uMouse, mouse.x, mouse.y);
    gl!.uniform1f(uAmp, mouse.amp);
    for (let l = 0; l < LINES; l++) gl!.drawArrays(gl!.LINE_STRIP, l * PTS, PTS);
  }

  new ResizeObserver(resize).observe(canvas);
  resize();
  canvas.dataset.ready = 'true';
  if (reduce) return;

  let visible = true, raf = 0;
  const t0 = performance.now();
  const loop = (now: number) => {
    const k = 0.07;
    mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
    mouse.amp += (mouse.tamp - mouse.amp) * 0.04;
    draw((now - t0) / 1000);
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(canvas);
  document.addEventListener('visibilitychange', start);
  start();
}
