# Reservas en línea · Apps Script

Hay dos proyectos de Apps Script que trabajan sobre la **misma hoja de reservas**:

| Proyecto | Archivos | Para qué | Quién entra |
|---|---|---|---|
| **API pública** | `Comun.gs` + `api/Api.gs` | La web consulta las horas ocupadas y envía reservas | Cualquiera, pero solo recibe horas ocupadas, nunca nombres ni teléfonos |
| **Panel de administración** | `Comun.gs` + `admin/Panel.gs` + `admin/panel.html` | Ver y gestionar reservas desde el celular | Solo los correos autorizados que además pueden editar la hoja |

`Comun.gs` es el mismo archivo en los dos proyectos. Si cambias uno, pega el otro igual.

## Instalación actual (hecha con clasp)

Los dos proyectos ya están creados en la cuenta de la dueña de la hoja y publicados:

- **API** (vinculada a la hoja): editor en la hoja → Extensiones → Apps Script.
- **Panel**: proyecto independiente "Fly Fly · Panel de reservas" en <https://script.google.com>.

Los ajustes (correos, ID de la hoja, enlace del panel) están en el archivo **`Config.gs`** de cada proyecto y se editan desde el editor de Apps Script. Ese archivo no se sube al repositorio.

Para subir cambios del código, ejecuta `bash apps-script/subir.sh`, o `subir.sh api` / `subir.sh admin` para uno solo. El script sube los archivos y actualiza la publicación **sin cambiar las URL**. La configuración local de clasp (`.clasp.json`, `.deployment`) y `Config.gs` viven en `apps-script/.build/`, que Git ignora.

La guía manual de abajo sirve para reinstalar desde cero.

## Antes de empezar, en la hoja

1. En **Configuración**, cambia **B12 (Primer vuelo)** a `4:00 p. m.`. Hoy dice 4:15 y las fórmulas marcarían "Fuera de horario" las reservas de las 4:00.
2. En **Compartir**, deja la hoja como **Restringida** y comparte solo con el equipo.

## 1. API pública (vinculada a la hoja)

1. Abre la hoja → **Extensiones → Apps Script**.
2. Borra el contenido de `Código.gs`. Crea dos archivos de secuencia de comandos llamados `Comun` y `Api`, y pega `Comun.gs` y `api/Api.gs`.
3. **Configuración del proyecto** (engranaje) → zona horaria **(GMT-05:00) Bogotá**.
4. En el editor elige la función **`configurarHoja`** y pulsa **▶ Ejecutar**. Acepta los permisos: Google mostrará "app no verificada", así que pulsa *Configuración avanzada → Ir a…*. Se crean las pestañas **Fechas especiales** y **Reservas web**.
5. **Configuración del proyecto → Propiedades del script**:
   - `AVISO_CORREOS`: correos que reciben aviso de cada reserva nueva, separados por coma.
   - `PANEL_URL`: el enlace del panel. Se rellena después del paso 2.
6. **Implementar → Nueva implementación → Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
7. Copia la **URL de la aplicación web** (termina en `/exec`). Esa URL va en la web.

> Cada vez que cambies el código: **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: nueva**. Así se conserva la misma URL.

## 2. Panel de administración (proyecto independiente)

1. Ve a <https://script.google.com> → **Nuevo proyecto** → llámalo "Fly Fly · Panel".
2. Crea `Comun` y `Panel` (secuencias de comandos) y `panel` (**HTML**), y pega los archivos.
3. Zona horaria **Bogotá**, igual que antes.
4. **Propiedades del script**:
   - `SHEET_ID`: el ID de la hoja, lo que va entre `/d/` y `/edit` en su enlace.
   - `ADMIN_CORREOS`: los correos del equipo que pueden entrar, separados por coma.
5. **Implementar → Nueva implementación → Aplicación web**:
   - Ejecutar como: **Usuario que accede a la aplicación web**
   - Quién tiene acceso: **Cualquier usuario con una cuenta de Google**

   Así cada persona entra con su cuenta y el panel solo abre si su correo está autorizado y puede editar la hoja.
6. Abre la URL en el celular, entra con tu cuenta y acepta los permisos la primera vez. Luego, en Chrome, abre el menú ⋮ y elige **Agregar a la pantalla principal**. En Safari, usa Compartir → **Agregar a inicio**.
7. Pega esa URL en `PANEL_URL` del proyecto de la API para que llegue en los correos de aviso.

## 3. Conectar la web

En GitHub: **Settings → Secrets and variables → Actions → Variables → New repository variable**

- Nombre: `PUBLIC_RESERVAS_API`
- Valor: la URL `/exec` de la API pública

Vuelve a publicar la web: un push a `main`, o **Actions → Deploy → Run workflow**. Sin esa variable, `/reservar` muestra un aviso y manda a WhatsApp.

## Cómo funciona

- **Reglas:**
  - Se puede reservar de viernes a domingo: viernes y sábado de 4:00 a 10:00 p. m., domingo de 2:00 a 8:00 p. m.
  - Hacen falta al menos 2 horas de antelación, y se puede reservar hasta 60 días adelante.
  - Las horas de inicio van cada 15 minutos.
  - Cada vuelo ocupa su duración más el margen de **Configuración** (B9). El vuelo, margen incluido, debe terminar antes del cierre.
  - Las duraciones y precios se leen de **Configuración**.
- **Simuladores:**
  - Hay 5. Naranja es para Piloto Master; los demás planes usan Rojo, Verde, Gris y Blanco.
  - Un grupo vuela a la misma hora, con un simulador por piloto, como máximo 5. Para grupos mayores se escribe por WhatsApp.
- **Horas ocupadas:** se cuentan las filas de **Reservas** y de **Historial reservas** que no están canceladas. Las pendientes también ocupan su horario.
- **Reserva desde la web:**
  - Se escribe una fila por piloto en **Reservas**, con estado **Pendiente**, medio **Página web** y el simulador ya asignado.
  - En Observaciones va el código (`[W261219-K7Q]`) y el detalle del grupo. Los acompañantes que no vuelan se anotan en la primera fila del grupo.
  - Se añade un resumen en **Reservas web**.
  - Antes de escribir, el servidor bloquea un momento y vuelve a comprobar el cupo, para que dos personas no puedan tomar el mismo horario.
- **Fechas especiales:**
  - Una fila con fecha y sin horas cierra ese día.
  - Una fila con horas abre ese día en ese horario, aunque no sea fin de semana.
  - La web lo refleja en unos 5 minutos.
- **Panel:**
  - Pestañas: Pendientes, Ayer, Hoy, Mañana, Próximos 14 días, y Buscar por nombre, teléfono o código.
  - Confirmar o cancelar actúa sobre todo el grupo. Asistió, Pagó, método y monto se marcan por piloto.
  - Tiene un botón de WhatsApp con un mensaje de confirmación ya escrito.
  - Para ver un día del histórico, cambia la fecha en la pestaña Hoy.
- **Límites:**
  - La web escribe solo en las filas 6 a 304 de **Reservas**, que son las que lee "Lista completa". Cuando se llenen, hay que ampliar esas fórmulas.
  - Un mismo número puede enviar como máximo 3 solicitudes cada 30 minutos.
