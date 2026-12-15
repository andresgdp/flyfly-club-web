// Pase de abordar de una reserva web: se dibuja en un canvas con las fuentes de la marca,
// se muestra en el popup de confirmación y se descarga como PDF (generado aquí mismo, sin librerías).
import { LOGO_D } from '../data/logo';

export type DatosTiquete = {
  id: string;
  fechaLarga: string;      // "sábado 19 de dic"
  hora: string;            // "4:15 p. m."
  titular: string;
  pilotos: { nombre: string; plan: string; min: number }[];
  acomp: number;
  total: string;           // "$135.000"
  eligeDestino: boolean;   // algún plan permite elegir aeronave y destino
  direccion: string;
};

const W = 600;
const C = {
  paper: '#fdfdff', ink: '#0600ab', deep: '#00033d', soft: '#4a4f8c', rule: '#c9ccec', magenta: '#d82fc0',
};
const F = {
  display: '"Archivo Variable", Archivo, sans-serif',
  body: '"Hanken Grotesk Variable", "Hanken Grotesk", sans-serif',
  data: '"Martian Mono Variable", "Martian Mono", monospace',
};

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string; fontStretch?: string };

/** Espera a que las fuentes de la marca estén listas para el canvas. */
async function cargarFuentes() {
  await Promise.all([
    document.fonts.load(`800 40px ${F.display}`),
    document.fonts.load(`700 18px ${F.body}`),
    document.fonts.load(`400 12px ${F.data}`),
  ]).catch(() => {});
}

function recortar(ctx: Ctx, txt: string, max: number) {
  if (ctx.measureText(txt).width <= max) return txt;
  while (txt.length > 1 && ctx.measureText(txt + '…').width > max) txt = txt.slice(0, -1);
  return txt + '…';
}

function texto(ctx: Ctx, txt: string, x: number, y: number, font: string, color: string, opts: { align?: CanvasTextAlign; max?: number; track?: number } = {}) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = opts.align ?? 'left';
  ctx.letterSpacing = `${opts.track ?? 0}px`;
  ctx.fillText(opts.max ? recortar(ctx, txt, opts.max) : txt, x, y);
  ctx.letterSpacing = '0px';
}

const etiqueta = (ctx: Ctx, txt: string, x: number, y: number, color = C.soft, align?: CanvasTextAlign) =>
  texto(ctx, txt.toUpperCase(), x, y, `400 9.5px ${F.data}`, color, { align, track: 1.2 });

function rect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Barras decorativas derivadas del código: siempre iguales para la misma reserva. */
function barras(ctx: Ctx, codigo: string, x: number, y: number, w: number, h: number) {
  let s = 0;
  for (const ch of codigo) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  ctx.fillStyle = C.deep;
  for (let cx = x; cx < x + w - 4; ) {
    const bw = 1 + Math.floor(rnd() * 3.2);
    ctx.fillRect(cx, y, bw, h);
    cx += bw + 1.5 + Math.floor(rnd() * 3);
  }
}

/** Dibuja el pase. Fondo transparente fuera de la tarjeta (las muescas quedan caladas). */
export async function dibujarTiquete(d: DatosTiquete, escala = 2): Promise<HTMLCanvasElement> {
  await cargarFuentes();
  const P = 36;
  const filaP = 34;
  const headH = 214;
  const bodyH = 262 + d.pilotos.length * filaP;
  const stubH = 230;
  const H = headH + bodyH + stubH;

  const cv = document.createElement('canvas');
  cv.width = W * escala;
  cv.height = H * escala;
  const ctx = cv.getContext('2d') as Ctx;
  ctx.scale(escala, escala);
  ctx.textBaseline = 'alphabetic';

  // Tarjeta
  rect(ctx, 0, 0, W, H, 26);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);

  // Cabecera con la luz de estudio de la marca
  const g = ctx.createLinearGradient(0, 0, W, headH);
  g.addColorStop(0, '#2a1fd1');
  g.addColorStop(0.55, '#7b2ff7');
  g.addColorStop(1, '#d65ad8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, headH);
  const brillo = ctx.createRadialGradient(W * 0.92, 10, 0, W * 0.92, 10, 260);
  brillo.addColorStop(0, 'rgb(240 122 212 / .55)');
  brillo.addColorStop(1, 'rgb(240 122 212 / 0)');
  ctx.fillStyle = brillo;
  ctx.fillRect(0, 0, W, headH);
  const cielo = ctx.createRadialGradient(40, headH, 0, 40, headH, 240);
  cielo.addColorStop(0, 'rgb(67 177 241 / .45)');
  cielo.addColorStop(1, 'rgb(67 177 241 / 0)');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, W, headH);

  // Logo
  ctx.save();
  ctx.translate(P, 30);
  ctx.scale(30 / 84, 30 / 84);
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D(LOGO_D));
  ctx.restore();
  texto(ctx, 'FLY FLY CLUB', P + 50, 50, `400 10px ${F.data}`, 'rgb(255 255 255 / .85)', { track: 2 });

  // Sello "pre check-in"
  ctx.font = `400 9.5px ${F.data}`;
  ctx.letterSpacing = '1.2px';
  const sello = 'PRE CHECK-IN';
  const sw = ctx.measureText(sello).width + 22;
  ctx.letterSpacing = '0px';
  rect(ctx, W - P - sw, 32, sw, 24, 12);
  ctx.strokeStyle = 'rgb(255 255 255 / .8)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  texto(ctx, sello, W - P - sw / 2, 48, `400 9.5px ${F.data}`, '#fff', { align: 'center', track: 1.2 });

  // Ruta
  etiqueta(ctx, 'Pase de abordar', P, 96, 'rgb(255 255 255 / .75)');
  ctx.fontStretch = 'expanded';
  texto(ctx, 'CLO', P, 162, `850 64px ${F.display}`, '#fff');
  texto(ctx, '???', W - P, 162, `850 64px ${F.display}`, '#fff', { align: 'right' });
  ctx.fontStretch = 'normal';
  texto(ctx, 'Cali · Barrio Granada', P, 188, `600 13px ${F.body}`, 'rgb(255 255 255 / .85)');
  texto(ctx, d.eligeDestino ? 'Lo eliges a bordo' : 'Vuelo del día', W - P, 188, `600 13px ${F.body}`, 'rgb(255 255 255 / .85)', { align: 'right' });

  // Línea de vuelo con avión
  const ly = 136, lx1 = 200, lx2 = W - 200;
  ctx.strokeStyle = 'rgb(255 255 255 / .6)';
  ctx.setLineDash([3, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(lx1, ly); ctx.lineTo(lx2, ly); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(W / 2, ly);
  ctx.rotate(Math.PI / 2);
  ctx.scale(1.4, 1.4);
  ctx.translate(-12, -12);
  ctx.beginPath(); ctx.arc(12, 12, 15, 0, Math.PI * 2); ctx.fillStyle = '#5a29e6'; ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D('M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z'));
  ctx.restore();

  // Cuerpo
  let y = headH + 44;
  etiqueta(ctx, 'A nombre de', P, y);
  etiqueta(ctx, 'Código de reserva', W - P, y, C.soft, 'right');
  y += 30;
  texto(ctx, d.id, W - P, y, `500 21px ${F.data}`, C.magenta, { align: 'right' });
  ctx.font = `500 21px ${F.data}`;
  const anchoCod = ctx.measureText(d.id).width;
  ctx.fontStretch = 'semi-expanded';
  texto(ctx, d.titular.toUpperCase(), P, y, `820 24px ${F.display}`, C.deep, { max: W - 2 * P - anchoCod - 24 });
  ctx.fontStretch = 'normal';

  y += 40;
  const cols = [['Fecha', d.fechaLarga], ['Abordaje', d.hora], ['Pilotos', String(d.pilotos.length)], ['No vuelan', String(d.acomp)]];
  const cw = [196, 132, 100, 100];
  let cx = P;
  cols.forEach(([k, v], i) => {
    etiqueta(ctx, k, cx, y);
    const val = i === 0 ? v.charAt(0).toUpperCase() + v.slice(1) : v;
    texto(ctx, val, cx, y + 24, `700 16px ${F.body}`, C.deep, { max: cw[i] - 12 });
    cx += cw[i];
  });

  y += 50;
  ctx.strokeStyle = C.rule;
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(P, y); ctx.lineTo(W - P, y); ctx.stroke();
  ctx.setLineDash([]);

  y += 26;
  etiqueta(ctx, 'Tripulación', P, y);
  d.pilotos.forEach((p, i) => {
    const fy = y + 26 + i * filaP;
    texto(ctx, `P${i + 1}`, P, fy, `400 11px ${F.data}`, C.magenta);
    texto(ctx, p.nombre, P + 36, fy, `700 15px ${F.body}`, C.deep, { max: 260 });
    texto(ctx, `${p.plan} · ${p.min} min`, W - P, fy, `500 14px ${F.body}`, C.soft, { align: 'right', max: 220 });
  });
  y += 26 + d.pilotos.length * filaP;
  etiqueta(ctx, 'Total estimado', P, y + 4);
  texto(ctx, d.total, W - P, y + 6, `500 19px ${F.data}`, C.magenta, { align: 'right' });

  // Perforación
  const py = headH + bodyH;
  ctx.strokeStyle = C.rule;
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(26, py); ctx.lineTo(W - 26, py); ctx.stroke();
  ctx.setLineDash([]);

  // Talón: estado + barras
  y = py + 40;
  ctx.font = `400 9.5px ${F.data}`;
  ctx.letterSpacing = '1.2px';
  const est = 'PENDIENTE DE CONFIRMACIÓN';
  const ew = ctx.measureText(est).width + 26;
  ctx.letterSpacing = '0px';
  rect(ctx, P, y - 16, ew, 26, 13);
  ctx.fillStyle = 'rgb(216 47 192 / .1)';
  ctx.fill();
  texto(ctx, est, P + ew / 2, y + 1, `400 9.5px ${F.data}`, '#9b1586', { align: 'center', track: 1.2 });
  texto(ctx, 'Aún no es válido para abordar: te confirmamos por WhatsApp.', P, y + 36, `500 13.5px ${F.body}`, C.soft);

  barras(ctx, d.id, P, y + 58, W - 2 * P, 58);
  texto(ctx, d.id.split('').join(' '), W / 2, y + 138, `400 11px ${F.data}`, C.deep, { align: 'center', track: 1 });
  texto(ctx, d.direccion, W / 2, y + 166, `500 11.5px ${F.body}`, C.soft, { align: 'center', max: W - 2 * P });

  ctx.restore();

  // Muescas caladas a los lados de la perforación
  ctx.globalCompositeOperation = 'destination-out';
  [0, W].forEach((x) => { ctx.beginPath(); ctx.arc(x, py, 16, 0, Math.PI * 2); ctx.fill(); });
  ctx.globalCompositeOperation = 'source-over';
  return cv;
}

/** PDF de una página con la imagen del pase (JPEG), del tamaño exacto del pase. */
export async function tiqueteAPdf(cv: HTMLCanvasElement): Promise<Blob> {
  const fondo = document.createElement('canvas');
  fondo.width = cv.width;
  fondo.height = cv.height;
  const fx = fondo.getContext('2d')!;
  fx.fillStyle = '#fff';
  fx.fillRect(0, 0, fondo.width, fondo.height);
  fx.drawImage(cv, 0, 0);
  const jpg = new Uint8Array(await (await new Promise<Blob>((ok, ko) =>
    fondo.toBlob((b) => (b ? ok(b) : ko(new Error('canvas'))), 'image/jpeg', 0.93))).arrayBuffer());

  // 360 pt de ancho ≈ 12,7 cm, como un pase impreso.
  const wPt = 360, hPt = +(360 * cv.height / cv.width).toFixed(2);
  const contenido = `q ${wPt} 0 0 ${hPt} 0 0 cm /Im0 Do Q`;
  const enc = new TextEncoder();
  const partes: Uint8Array[] = [];
  const offsets: number[] = [];
  let largo = 0;
  const add = (p: string | Uint8Array) => { const b = typeof p === 'string' ? enc.encode(p) : p; partes.push(b); largo += b.length; };
  const obj = (n: number, cuerpo: string) => { offsets[n] = largo; add(`${n} 0 obj\n${cuerpo}\nendobj\n`); };

  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt} ${hPt}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = largo;
  add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
  add(jpg);
  add('\nendstream\nendobj\n');
  obj(5, `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`);
  const xref = largo;
  add(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => String(offsets[n]).padStart(10, '0') + ' 00000 n \n').join('')}`);
  add(`trailer\n<< /Size 6 /Root 1 0 R /Info << /Title (Pase de abordar Fly Fly Club) >> >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes, { type: 'application/pdf' });
}
