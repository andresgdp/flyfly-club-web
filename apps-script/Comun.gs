/**
 * Fly Fly · lógica compartida de reservas.
 * Este archivo va IGUAL en los dos proyectos de Apps Script (API pública y panel de administración).
 * Si lo cambias en uno, pégalo también en el otro.
 *
 * Las funciones que terminan en "_" son privadas: Apps Script no deja llamarlas desde el navegador.
 */

var FF = {
  TZ: 'America/Bogota',
  // Horario normal por día de la semana (0 = domingo … 6 = sábado). Un día que no aparece está cerrado.
  // Las excepciones (festivos, cierres, días extra) se anotan en la pestaña "Fechas especiales".
  HORARIO: { 5: ['16:00', '22:00'], 6: ['16:00', '22:00'], 0: ['14:00', '20:00'] },
  PASO_MIN: 15,          // las horas de inicio que se ofrecen van cada 15 min
  ANTELACION_MIN: 120,   // mínimo 2 horas antes del vuelo
  DIAS_MAX: 60,          // se puede reservar hasta 60 días hacia adelante
  MAX_PILOTOS: 5,        // hay 5 simuladores; grupos mayores van por WhatsApp (eventos)
  MAX_ACOMP: 20,
  SIMULADORES: ['Rojo', 'Naranja', 'Verde', 'Gris', 'Blanco'],
  SIM_MASTER: 'Naranja',          // Naranja es para Piloto Master; los demás planes no lo usan
  PLAN_MASTER: 'Piloto Master',
  PLANES_DEFECTO: { 'Despegue Express': [5, 30000], 'Vuelo de Prueba': [15, 45000], 'Piloto Pro': [30, 60000], 'Piloto Master': [60, 90000] },
  MARGEN_DEFECTO: 15,
  HOJA_RESERVAS: 'Reservas',
  HOJA_HISTORIAL: 'Historial reservas',
  HOJA_CONFIG: 'Configuración',
  HOJA_ESPECIALES: 'Fechas especiales',
  HOJA_WEB: 'Reservas web',
  R_PRIMERA: 6, R_ULTIMA: 304,   // filas de "Reservas" que tienen fórmulas y que lee "Lista completa"
  H_PRIMERA: 5,
};

// Columnas (1 = A) de cada hoja de origen.
var FF_COLS = {
  R: { fecha: 1, nombre: 2, tel: 3, plan: 4, acomp: 5, inicio: 6, sim: 7, estado: 8, medio: 9, pago: 10, metodo: 11, fin: 13, resultado: 14, obs: 15, asistio: 16, monto: 17, bloqueo: 20, contacto: 21, ancho: 21 },
  H: { fecha: 1, nombre: 2, tel: 3, acomp: 4, plan: 5, sim: 6, inicio: 7, bloqueo: 8, fin: 9, estado: 10, medio: 11, asistio: 12, pago: 13, metodo: 14, monto: 16, obs: 17, ancho: 17 },
};

/** Ajuste: primero Propiedades del script; si no está, el archivo Config.gs (FF_CONFIG). */
function ffAjuste_(k) {
  var v = PropertiesService.getScriptProperties().getProperty(k);
  if (v) return v;
  return typeof FF_CONFIG !== 'undefined' && FF_CONFIG[k] ? String(FF_CONFIG[k]) : '';
}

function ffLibro_() {
  var id = ffAjuste_('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

/** "16:20", "16:20:00", "4:20 p. m.", "4:20 PM" → minutos desde medianoche (o null). */
function ffMin_(txt) {
  var s = String(txt == null ? '' : txt).toLowerCase().replace(/[\s.  ]/g, '');
  var m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?(am|pm)?$/);
  if (!m) return null;
  var h = +m[1], mi = +m[2];
  if (m[3]) { h = h % 12; if (m[3] === 'pm') h += 12; }
  return h < 24 && mi < 60 ? h * 60 + mi : null;
}

/** 960 → "16:00" */
function ffHHMM_(min) {
  var h = Math.floor(min / 60), m = min % 60;
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
}

/** 960 → "4:00 p. m." */
function ffHora12_(min) {
  var h = Math.floor(min / 60), m = min % 60, pm = h >= 12;
  h = h % 12 || 12;
  return h + ':' + (m < 10 ? '0' : '') + m + (pm ? ' p. m.' : ' a. m.');
}

function ffHoy_() {
  var d = new Date();
  return { fecha: Utilities.formatDate(d, FF.TZ, 'yyyy-MM-dd'), min: ffMin_(Utilities.formatDate(d, FF.TZ, 'HH:mm')) };
}

/** Suma días a una fecha "yyyy-MM-dd" sin depender de la zona horaria. */
function ffSumarDias_(fecha, n) {
  var p = fecha.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return d.toISOString().slice(0, 10);
}

function ffDiaSemana_(fecha) {
  var p = fecha.split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay();
}

/** Duración y precio de cada plan, y margen entre vuelos, leídos de "Configuración". */
function ffReglas_(ss) {
  var planes = {}, margen = FF.MARGEN_DEFECTO;
  try {
    var sh = ss.getSheetByName(FF.HOJA_CONFIG);
    sh.getRange('A4:C7').getValues().forEach(function (r) {
      if (r[0] && Number(r[1]) > 0) planes[String(r[0]).trim()] = { min: Number(r[1]), precio: Number(r[2]) || 0 };
    });
    var m = sh.getRange('B9').getValue();
    if (m !== '' && Number(m) >= 0 && Number(m) < 120) margen = Number(m);
  } catch (e) { /* si la hoja cambió, se usan los valores por defecto */ }
  if (!Object.keys(planes).length) {
    Object.keys(FF.PLANES_DEFECTO).forEach(function (k) { planes[k] = { min: FF.PLANES_DEFECTO[k][0], precio: FF.PLANES_DEFECTO[k][1] }; });
  }
  return { planes: planes, margen: margen };
}

/** Fechas especiales: { "2026-12-25": { cerrado: true } | { abre, cierra, nota } } */
function ffEspeciales_(ss) {
  var out = {}, sh = ss.getSheetByName(FF.HOJA_ESPECIALES);
  if (!sh || sh.getLastRow() < 2) return out;
  var tz = ss.getSpreadsheetTimeZone(), rg = sh.getRange(2, 1, sh.getLastRow() - 1, 4);
  var val = rg.getValues(), dis = rg.getDisplayValues();
  for (var i = 0; i < val.length; i++) {
    if (!(val[i][0] instanceof Date)) continue;
    var f = Utilities.formatDate(val[i][0], tz, 'yyyy-MM-dd');
    var abre = ffMin_(dis[i][1]), cierra = ffMin_(dis[i][2]), nota = String(val[i][3] || '');
    out[f] = abre != null && cierra != null && cierra > abre ? { abre: abre, cierra: cierra, nota: nota } : { cerrado: true, nota: nota };
  }
  return out;
}

/** Horario de un día concreto, o null si está cerrado. */
function ffHorario_(fecha, especiales) {
  var e = especiales[fecha];
  if (e) return e.cerrado ? null : e;
  var h = FF.HORARIO[ffDiaSemana_(fecha)];
  return h ? { abre: ffMin_(h[0]), cierra: ffMin_(h[1]), nota: '' } : null;
}

/** Todas las filas de "Reservas" e "Historial reservas" como objetos. */
function ffLeerTodo_(ss) {
  var tz = ss.getSpreadsheetTimeZone(), out = [];
  [['R', FF.HOJA_RESERVAS, FF.R_PRIMERA], ['H', FF.HOJA_HISTORIAL, FF.H_PRIMERA]].forEach(function (d) {
    var sh = ss.getSheetByName(d[1]);
    if (!sh) return;
    var c = FF_COLS[d[0]], n = sh.getLastRow() - d[2] + 1;
    if (n < 1) return;
    var rg = sh.getRange(d[2], 1, n, c.ancho), val = rg.getValues(), dis = rg.getDisplayValues();
    for (var i = 0; i < n; i++) {
      var v = val[i], t = dis[i];
      var g = function (k) { return v[c[k] - 1]; };
      var gd = function (k) { return t[c[k] - 1]; };
      if (!g('nombre') && !g('plan')) continue;
      var f = g('fecha');
      var ini = ffMin_(gd('inicio')), fin = ffMin_(gd('fin')), bloq = Number(g('bloqueo')) || 0;
      if (ini != null && fin == null && bloq) fin = ini + bloq;
      var estado = String(g('estado') || '').trim();
      if (!estado && d[0] === 'R') estado = String(g('resultado') || '').trim();
      var obs = String(g('obs') || '');
      out.push({
        src: d[0], fila: d[2] + i,
        fecha: f instanceof Date ? Utilities.formatDate(f, tz, 'yyyy-MM-dd') : '',
        nombre: String(g('nombre') || '').trim(),
        tel: String(gd('tel') || '').trim(),
        plan: String(g('plan') || '').trim(),
        acomp: Number(g('acomp')) || 0,
        sim: String(g('sim') || '').trim(),
        ini: ini, fin: fin, estado: estado,
        medio: String(g('medio') || '').trim(),
        pago: String(g('pago') || '').trim(),
        asistio: String(g('asistio') || '').trim(),
        metodo: String(g('metodo') || '').trim(),
        monto: Number(g('monto')) || 0,
        obs: obs,
        id: (obs.match(/\[(W[0-9A-Z-]+)\]/) || [])[1] || '',
      });
    }
  });
  return out;
}

/** Intervalos ocupados por simulador en una fecha: { Rojo: [[960, 1005], …], … } */
function ffOcupado_(filas, fecha) {
  var b = {};
  FF.SIMULADORES.forEach(function (s) { b[s] = []; });
  filas.forEach(function (r) {
    if (r.fecha === fecha && r.estado !== 'Cancelada' && b[r.sim] && r.ini != null && r.fin != null && r.fin > r.ini) b[r.sim].push([r.ini, r.fin]);
  });
  return b;
}

/**
 * Asigna un simulador a cada piloto para empezar a la hora "ini" (minutos).
 * Piloto Master prefiere Naranja; los demás planes nunca usan Naranja.
 * Devuelve un arreglo de nombres de simulador (mismo orden que pilotos) o null si no caben.
 */
function ffAsignar_(pilotos, ini, ocup, reglas) {
  var usados = {}, res = [];
  var dur = function (p) { return reglas.planes[p.plan].min + reglas.margen; };
  var orden = pilotos.map(function (_, i) { return i; }).sort(function (a, b) { return dur(pilotos[b]) - dur(pilotos[a]); });
  var opciones = function (plan) {
    var resto = FF.SIMULADORES.filter(function (s) { return s !== FF.SIM_MASTER; });
    return plan === FF.PLAN_MASTER ? [FF.SIM_MASTER].concat(resto) : resto;
  };
  var libre = function (sim, a, b) {
    return !usados[sim] && (ocup[sim] || []).every(function (iv) { return b <= iv[0] || a >= iv[1]; });
  };
  var bt = function (k) {
    if (k === orden.length) return true;
    var i = orden[k], p = pilotos[i], fin = ini + dur(p), ops = opciones(p.plan);
    for (var j = 0; j < ops.length; j++) {
      if (!libre(ops[j], ini, fin)) continue;
      usados[ops[j]] = true; res[i] = ops[j];
      if (bt(k + 1)) return true;
      delete usados[ops[j]];
    }
    return false;
  };
  return bt(0) ? res : null;
}

/** Comprueba día, horario, antelación y cupo. Devuelve { error } o { asignacion }. */
function ffValidarHueco_(fecha, ini, pilotos, reglas, horario, ocup, ahora) {
  if (!horario) return { error: 'Ese día no hay vuelos.' };
  if (fecha > ffSumarDias_(ahora.fecha, FF.DIAS_MAX)) return { error: 'Solo recibimos reservas hasta ' + FF.DIAS_MAX + ' días adelante.' };
  if ((ini - horario.abre) % FF.PASO_MIN !== 0 || ini < horario.abre) return { error: 'Esa hora no está disponible.' };
  var maxDur = 0;
  pilotos.forEach(function (p) { maxDur = Math.max(maxDur, reglas.planes[p.plan].min + reglas.margen); });
  if (ini + maxDur > horario.cierra) return { error: 'Ese vuelo terminaría después del cierre.' };
  var diasHasta = Math.round((Date.parse(fecha) - Date.parse(ahora.fecha)) / 864e5);
  if (diasHasta * 1440 + ini - ahora.min < FF.ANTELACION_MIN) return { error: 'Reserva con al menos 2 horas de anticipación.' };
  var asig = ffAsignar_(pilotos, ini, ocup, reglas);
  if (!asig) return { error: 'Ese horario ya no tiene cupo para tu grupo. Elige otro.' };
  return { asignacion: asig };
}

function ffJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
