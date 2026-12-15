/**
 * Fly Fly · panel de administración de reservas (proyecto de Apps Script independiente).
 * Se publica como aplicación web: Ejecutar como "Usuario que accede", Acceso "Cualquier usuario con cuenta de Google".
 * Así cada persona entra con su propia cuenta y solo funciona si:
 *   1) su correo está en la propiedad ADMIN_CORREOS, y
 *   2) tiene permiso de edición en la hoja de reservas.
 *
 * Propiedades del script:
 *   SHEET_ID       ID de la hoja de reservas (lo que va entre /d/ y /edit en su enlace)
 *   ADMIN_CORREOS  correos autorizados, separados por coma
 */

function doGet() {
  var correo = ffPanelCorreo_();
  if (!ffPanelAutorizado_(correo)) {
    return HtmlService.createHtmlOutput(
      '<meta name="viewport" content="width=device-width,initial-scale=1"><div style="font-family:system-ui;padding:2rem;max-width:28rem">' +
      '<h2>Sin acceso</h2><p>La cuenta <b>' + (correo ? correo.replace(/[<>&"]/g, '') : 'actual') + '</b> no está autorizada para ver las reservas.</p>' +
      '<p>Pide que la agreguen, o entra con otra cuenta de Google.</p></div>'
    ).setTitle('Fly Fly · Reservas');
  }
  var t = HtmlService.createTemplateFromFile('panel');
  t.usuario = correo;
  return t.evaluate()
    .setTitle('Fly Fly · Reservas')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

function ffPanelCorreo_() { return String(Session.getActiveUser().getEmail() || '').toLowerCase(); }

function ffPanelAutorizado_(correo) {
  var lista = ffAjuste_('ADMIN_CORREOS')
    .toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(String);
  return !!correo && lista.indexOf(correo) >= 0;
}

function ffPanelExigir_() {
  if (!ffPanelAutorizado_(ffPanelCorreo_())) throw new Error('Sin acceso.');
}

/** Reservas entre dos fechas (incluidas) + todas las pendientes de hoy en adelante. */
function panelDatos(desde, hasta) {
  ffPanelExigir_();
  var ss = ffLibro_(), filas = ffLeerTodo_(ss), hoy = ffHoy_();
  if (!desde || !hasta) { desde = ffSumarDias_(hoy.fecha, -1); hasta = ffSumarDias_(hoy.fecha, 14); }
  var enRango = filas.filter(function (r) { return r.fecha >= desde && r.fecha <= hasta; });
  var pendientes = filas.filter(function (r) { return r.fecha >= hoy.fecha && r.estado === 'Pendiente'; });
  return { hoy: hoy, rango: [desde, hasta], filas: enRango, pendientes: pendientes, reglas: ffReglas_(ss) };
}

/** Búsqueda en todo el histórico por nombre, teléfono o ID de reserva web. */
function panelBuscar(q) {
  ffPanelExigir_();
  q = String(q || '').toLowerCase().trim();
  if (q.length < 3) return [];
  var digitos = q.replace(/\D/g, '');
  return ffLeerTodo_(ffLibro_()).filter(function (r) {
    return r.nombre.toLowerCase().indexOf(q) >= 0 || r.id.toLowerCase() === q ||
      (digitos.length >= 4 && r.tel.replace(/\D/g, '').indexOf(digitos) >= 0);
  }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : (a.ini || 0) - (b.ini || 0); }).slice(0, 200);
}

var FF_EDITABLE = {
  estado: ['Confirmada', 'Pendiente', 'Cancelada'],
  asistio: ['Sí', 'No', ''],
  pago: ['Sí', 'No', ''],
  metodo: ['Transferencia', 'Efectivo', 'Tarjeta en caja', 'Cortesía', ''],
  monto: null, // número
};

/**
 * Cambia campos de varias filas a la vez.
 * cambios: [{ src: 'R'|'H', fila, fecha, nombre, campos: { estado?, asistio?, pago?, metodo?, monto? } }]
 * Antes de escribir comprueba que cada fila sigue siendo la misma (fecha y nombre), por si alguien reordenó la hoja.
 */
function panelGuardar(cambios) {
  ffPanelExigir_();
  var ss = ffLibro_(), tz = ss.getSpreadsheetTimeZone(), quien = ffPanelCorreo_(), idsWeb = {};
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    cambios.forEach(function (c) {
      var cols = FF_COLS[c.src];
      if (!cols) throw new Error('Origen no válido.');
      var sh = ss.getSheetByName(c.src === 'R' ? FF.HOJA_RESERVAS : FF.HOJA_HISTORIAL);
      var fila = Number(c.fila);
      var actual = sh.getRange(fila, 1, 1, cols.ancho).getValues()[0];
      var fechaActual = actual[cols.fecha - 1] instanceof Date ? Utilities.formatDate(actual[cols.fecha - 1], tz, 'yyyy-MM-dd') : '';
      if (fechaActual !== c.fecha || String(actual[cols.nombre - 1]).trim() !== c.nombre) {
        throw new Error('La hoja cambió mientras tanto (fila ' + fila + '). Recarga el panel e intenta de nuevo.');
      }
      Object.keys(c.campos || {}).forEach(function (k) {
        var v = c.campos[k];
        if (!(k in FF_EDITABLE)) throw new Error('Campo no editable: ' + k);
        if (k === 'monto') { v = v === '' || v == null ? '' : Number(v); if (v !== '' && !(v >= 0)) throw new Error('Monto no válido.'); }
        else if (FF_EDITABLE[k].indexOf(v) < 0) throw new Error('Valor no válido para ' + k + '.');
        sh.getRange(fila, cols[k]).setValue(v);
      });
      var id = (String(actual[cols.obs - 1] || '').match(/\[(W[0-9A-Z-]+)\]/) || [])[1];
      if (id && c.campos && c.campos.estado) idsWeb[id] = c.campos.estado;
    });
    // Refleja el estado en la pestaña "Reservas web".
    var log = ss.getSheetByName(FF.HOJA_WEB);
    if (log && log.getLastRow() > 1 && Object.keys(idsWeb).length) {
      var ids = log.getRange(2, 1, log.getLastRow() - 1, 1).getValues();
      ids.forEach(function (r, i) {
        if (idsWeb[r[0]]) log.getRange(i + 2, 12, 1, 4).setValues([[idsWeb[r[0]], log.getRange(i + 2, 13).getValue(), quien, new Date()]]);
      });
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return true;
}
