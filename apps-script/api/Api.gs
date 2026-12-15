/**
 * Fly Fly · API pública de reservas (proyecto de Apps Script vinculado a la hoja de reservas).
 * Se publica como aplicación web: Ejecutar como "Yo", Acceso "Cualquier persona".
 *
 * GET  ?accion=config          → planes, reglas y días abiertos (sin datos personales)
 * GET  ?accion=dia&fecha=AAAA-MM-DD → intervalos ocupados por simulador (sin datos personales)
 * POST {reserva en JSON}       → crea la reserva como "Pendiente"
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   AVISO_CORREOS  correos que reciben aviso de cada reserva nueva, separados por coma (opcional)
 *   PANEL_URL      enlace del panel de administración, para incluirlo en el aviso (opcional)
 */

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.accion === 'config') return ffJson_(apiConfig_());
    if (p.accion === 'dia') return ffJson_(apiDia_(String(p.fecha || '')));
    return ffJson_({ ok: false, error: 'Acción desconocida.' });
  } catch (err) {
    console.error(err);
    return ffJson_({ ok: false, error: 'No pudimos consultar la agenda. Intenta de nuevo en un momento.' });
  }
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    return ffJson_(apiReservar_(body));
  } catch (err) {
    console.error(err);
    return ffJson_({ ok: false, error: 'No pudimos registrar la reserva. Intenta de nuevo o escríbenos por WhatsApp.' });
  }
}

function apiConfig_() {
  var cache = CacheService.getScriptCache(), hit = cache.get('config');
  if (hit) return JSON.parse(hit);
  var ss = ffLibro_(), reglas = ffReglas_(ss), esp = ffEspeciales_(ss), hoy = ffHoy_(), fechas = [];
  for (var i = 0; i <= FF.DIAS_MAX; i++) {
    var f = ffSumarDias_(hoy.fecha, i), h = ffHorario_(f, esp);
    if (h) fechas.push({ fecha: f, abre: h.abre, cierra: h.cierra, nota: h.nota || '' });
  }
  var out = {
    ok: true,
    reglas: {
      planes: reglas.planes, margen: reglas.margen, paso: FF.PASO_MIN, antelacion: FF.ANTELACION_MIN,
      maxPilotos: FF.MAX_PILOTOS, maxAcomp: FF.MAX_ACOMP, simuladores: FF.SIMULADORES,
      simMaster: FF.SIM_MASTER, planMaster: FF.PLAN_MASTER,
    },
    fechas: fechas,
  };
  cache.put('config', JSON.stringify(out), 300);
  return out;
}

function apiDia_(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return { ok: false, error: 'Fecha no válida.' };
  var cache = CacheService.getScriptCache(), key = 'dia:' + fecha, hit = cache.get(key);
  var out;
  if (hit) out = JSON.parse(hit);
  else {
    var ss = ffLibro_(), h = ffHorario_(fecha, ffEspeciales_(ss));
    out = { ok: true, fecha: fecha, horario: h ? { abre: h.abre, cierra: h.cierra } : null, ocupado: h ? ffOcupado_(ffLeerTodo_(ss), fecha) : {} };
    cache.put(key, JSON.stringify(out), 30);
  }
  out.ahora = ffHoy_();
  return out;
}

function apiReservar_(b) {
  // Campo trampa: los humanos no lo ven; los bots lo rellenan.
  if (b.web) return { ok: false, error: 'No pudimos registrar la reserva.' };

  var limpio = function (s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); };
  var contacto = b.contacto || {};
  var r = {
    fecha: String(b.fecha || ''),
    min: ffMin_(b.hora),
    nombre: limpio(contacto.nombre, 80),
    tel: String(contacto.tel || '').replace(/[^\d+]/g, ''),
    correo: limpio(contacto.correo, 120),
    acomp: Number(b.acomp),
    nota: limpio(b.nota, 500),
    pilotos: Array.isArray(b.pilotos) ? b.pilotos.map(function (p) { return { nombre: limpio(p && p.nombre, 60), plan: limpio(p && p.plan, 40) }; }) : [],
  };

  var ss = ffLibro_(), reglas = ffReglas_(ss);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.fecha) || r.min == null) return { ok: false, error: 'Elige un día y una hora.' };
  if (r.nombre.length < 3) return { ok: false, error: 'Escribe el nombre de quien reserva.' };
  if (!/^\+?\d{7,15}$/.test(r.tel)) return { ok: false, error: 'Revisa el número de WhatsApp.' };
  if (r.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.correo)) return { ok: false, error: 'Revisa el correo.' };
  if (!(r.acomp >= 0 && r.acomp <= FF.MAX_ACOMP && r.acomp === Math.floor(r.acomp))) return { ok: false, error: 'Revisa el número de acompañantes.' };
  if (r.pilotos.length < 1 || r.pilotos.length > FF.MAX_PILOTOS) return { ok: false, error: 'Indica entre 1 y ' + FF.MAX_PILOTOS + ' personas que vuelan.' };
  for (var i = 0; i < r.pilotos.length; i++) {
    if (r.pilotos[i].nombre.length < 2) return { ok: false, error: 'Escribe el nombre de cada persona que vuela.' };
    if (!reglas.planes[r.pilotos[i].plan]) return { ok: false, error: 'Elige un plan para cada persona que vuela.' };
  }
  if (b.acepta !== true) return { ok: false, error: 'Debes autorizar el tratamiento de tus datos para reservar.' };

  // Máximo 3 solicitudes por número cada 30 minutos.
  var cache = CacheService.getScriptCache(), rl = 'rl:' + r.tel, n = Number(cache.get(rl) || 0);
  if (n >= 3) return { ok: false, error: 'Ya recibimos varias solicitudes de este número. Escríbenos por WhatsApp.' };

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'Hay mucha actividad en este momento. Intenta de nuevo.' };
  var id, asig, total = 0;
  try {
    var ahora = ffHoy_(), horario = ffHorario_(r.fecha, ffEspeciales_(ss));
    var v = ffValidarHueco_(r.fecha, r.min, r.pilotos, reglas, horario, ffOcupado_(ffLeerTodo_(ss), r.fecha), ahora);
    if (v.error) return { ok: false, error: v.error };
    asig = v.asignacion;
    r.pilotos.forEach(function (p) { total += reglas.planes[p.plan].precio; });
    id = 'W' + Utilities.formatDate(new Date(), FF.TZ, 'yyMMdd') + '-' + Math.random().toString(36).slice(2, 5).toUpperCase();
    apiEscribir_(ss, r, asig, id, total);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  cache.put(rl, String(n + 1), 1800);
  cache.remove('dia:' + r.fecha);
  try { apiAvisar_(r, asig, id, total); } catch (err) { console.error(err); }
  return { ok: true, id: id, fecha: r.fecha, hora: ffHHMM_(r.min), total: total };
}

function apiEscribir_(ss, r, asig, id, total) {
  var sh = ss.getSheetByName(FF.HOJA_RESERVAS), tz = ss.getSpreadsheetTimeZone();
  var n = FF.R_ULTIMA - FF.R_PRIMERA + 1, vals = sh.getRange(FF.R_PRIMERA, 1, n, 6).getValues(), libres = [];
  for (var i = 0; i < n && libres.length < r.pilotos.length; i++) {
    if (vals[i].every(function (x) { return x === '' || x === null; })) libres.push(FF.R_PRIMERA + i);
  }
  if (libres.length < r.pilotos.length) throw new Error('La hoja Reservas no tiene filas libres (filas ' + FF.R_PRIMERA + '–' + FF.R_ULTIMA + ').');

  var fecha = Utilities.parseDate(r.fecha, tz, 'yyyy-MM-dd');
  var hoy = Utilities.parseDate(Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd'), tz, 'yyyy-MM-dd');
  var grupo = r.pilotos.length + (r.pilotos.length === 1 ? ' piloto' : ' pilotos') +
    (r.acomp ? ' + ' + r.acomp + (r.acomp === 1 ? ' acompañante que no vuela' : ' acompañantes que no vuelan') : '');
  var obsPrincipal = '[' + id + '] Web · reserva de ' + r.nombre + (r.correo ? ' (' + r.correo + ')' : '') + ' · ' + grupo + (r.nota ? ' · Nota: ' + r.nota : '');

  r.pilotos.forEach(function (p, k) {
    var f = libres[k];
    // Los acompañantes que no vuelan se anotan una sola vez, en la primera fila del grupo.
    sh.getRange(f, 1, 1, 6).setValues([[fecha, p.nombre, "'" + r.tel, p.plan, k === 0 ? r.acomp : 0, r.min / 1440]]);
    sh.getRange(f, 6).setNumberFormat('h:mm am/pm');
    sh.getRange(f, 7, 1, 3).setValues([[asig[k], 'Pendiente', 'Página web']]);
    sh.getRange(f, 15).setValue(k === 0 ? obsPrincipal : '[' + id + '] Web · grupo de ' + r.nombre);
    sh.getRange(f, 21).setValue(hoy);
  });

  var log = ss.getSheetByName(FF.HOJA_WEB) || apiCrearHojaWeb_(ss);
  log.appendRow([
    id, new Date(), fecha, ffHora12_(r.min), r.nombre, "'" + r.tel, r.correo, r.pilotos.length,
    r.pilotos.map(function (p, k) { return p.nombre + ' (' + p.plan + ', ' + asig[k] + ')'; }).join('; '),
    r.acomp, total, 'Pendiente', r.nota, '', '',
  ]);
}

function apiCrearHojaWeb_(ss) {
  var sh = ss.insertSheet(FF.HOJA_WEB);
  sh.appendRow(['ID', 'Recibida', 'Fecha del vuelo', 'Hora', 'Reserva a nombre de', 'WhatsApp', 'Correo', 'Pilotos', 'Detalle de pilotos', 'Acompañantes que no vuelan', 'Total estimado', 'Estado', 'Nota del cliente', 'Revisada por', 'Revisada el']);
  sh.setFrozenRows(1);
  sh.getRange('1:1').setFontWeight('bold');
  return sh;
}

function apiAvisar_(r, asig, id, total) {
  var to = ffAjuste_('AVISO_CORREOS');
  if (!to) return;
  var p = r.fecha.split('-'), dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var cuando = dias[ffDiaSemana_(r.fecha)] + ' ' + (+p[2]) + '/' + (+p[1]) + ' · ' + ffHora12_(r.min);
  var lineas = [
    'Nueva reserva web PENDIENTE de revisar (' + id + ')', '',
    'Cuándo: ' + cuando,
    'A nombre de: ' + r.nombre,
    'WhatsApp: ' + r.tel + (r.correo ? '   Correo: ' + r.correo : ''),
    'Vuelan:',
  ].concat(r.pilotos.map(function (x, k) { return '  · ' + x.nombre + ' — ' + x.plan + ' (simulador ' + asig[k] + ')'; }))
    .concat([
      'Acompañantes que no vuelan: ' + r.acomp,
      'Total estimado: $' + total.toLocaleString('es-CO'),
      r.nota ? 'Nota: ' + r.nota : '',
      '', ffAjuste_('PANEL_URL') ? 'Revisar en el panel: ' + ffAjuste_('PANEL_URL') : '',
    ]);
  MailApp.sendEmail({ to: to, subject: 'Reserva web pendiente · ' + cuando + ' · ' + r.pilotos.length + (r.pilotos.length === 1 ? ' piloto' : ' pilotos'), body: lineas.join('\n'), name: 'Reservas Fly Fly' });
}

/**
 * Ejecútala UNA vez desde el editor (botón ▶ Ejecutar) para crear las pestañas
 * "Fechas especiales" y "Reservas web", y autorizar los permisos.
 */
function configurarHoja() {
  var ss = ffLibro_();
  if (!ss.getSheetByName(FF.HOJA_ESPECIALES)) {
    var sh = ss.insertSheet(FF.HOJA_ESPECIALES);
    sh.getRange('A1:D1').setValues([['Fecha', 'Abre', 'Cierra', 'Nota']]).setFontWeight('bold');
    sh.getRange('F1').setValue('Deja Abre y Cierra vacíos para cerrar ese día. Con horas (ej. 4:00 p. m.), ese día abre en ese horario aunque no sea viernes, sábado o domingo.');
    sh.getRange('A2:A').setNumberFormat('d/m/yyyy');
    sh.getRange('B2:C').setNumberFormat('h:mm am/pm');
    sh.setFrozenRows(1);
  }
  if (!ss.getSheetByName(FF.HOJA_WEB)) apiCrearHojaWeb_(ss);
  CacheService.getScriptCache().remove('config');
  console.log('Listo. Reglas leídas: ' + JSON.stringify(ffReglas_(ss)));
}
