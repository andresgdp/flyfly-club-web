---
name: Fly Fly Club
description: Pasaporte de seguridad para la primera aerolínea digital de Cali; simuladores de vuelo 360°, sala y gastronomía.
colors:
  ink: "#0600ab"
  ink-deep: "#00033d"
  ink-soft: "#4a4f8c"
  magenta: "#d82fc0"
  violet: "#7b2ff7"
  sky: "#43b1f1"
  pink: "#f07ad4"
  lilac: "#b9a3f8"
  violet-night: "#14063f"
  paper: "#f5f6fb"
  paper-2: "#eceefa"
  sheet: "#fdfdff"
  lilac-paper: "#f1ecff"
  rule: "#c9ccec"
  white: "#ffffff"
typography:
  display:
    fontFamily: "'Archivo Variable', 'Archivo', sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 5.4rem)"
    fontWeight: 880
    lineHeight: 0.88
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 115"
  display-poster:
    fontFamily: "'Archivo Variable', 'Archivo', sans-serif"
    fontSize: "clamp(3.5rem, 11vw, 6rem)"
    fontWeight: 900
    lineHeight: 0.85
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "'Archivo Variable', 'Archivo', sans-serif"
    fontSize: "1.3rem"
    fontWeight: 800
    lineHeight: 1.05
    fontVariation: "'wdth' 110"
  body:
    fontFamily: "'Hanken Grotesk Variable', 'Hanken Grotesk', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  lead:
    fontFamily: "'Hanken Grotesk Variable', 'Hanken Grotesk', sans-serif"
    fontSize: "1.1rem"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "'Hanken Grotesk Variable', 'Hanken Grotesk', sans-serif"
    fontSize: "1.05rem"
    fontWeight: 750
    lineHeight: 1.2
  label:
    fontFamily: "'Martian Mono Variable', 'Martian Mono', monospace"
    fontSize: "0.68rem"
    fontWeight: 400
    letterSpacing: "0.08em"
  data:
    fontFamily: "'Martian Mono Variable', 'Martian Mono', monospace"
    fontSize: "0.9rem"
    fontWeight: 400
    letterSpacing: "0em"
  mrz:
    fontFamily: "'Martian Mono Variable', 'Martian Mono', monospace"
    fontSize: "clamp(0.62rem, 1vw, 0.9rem)"
    fontWeight: 400
    letterSpacing: "0.24em"
rounded:
  tag: "6px"
  field: "14px"
  page: "clamp(14px, 1.6vw, 22px)"
  media: "22px"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  section: "clamp(5rem, 10vw, 9rem)"
  block: "clamp(3rem, 6vw, 5rem)"
  container: "1440px"
components:
  button-holo:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "1.05rem 1.6rem"
  button-holo-hover:
    textColor: "{colors.magenta}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "1rem 1.5rem"
  button-ink-hover:
    backgroundColor: "{colors.magenta}"
  button-on-dark:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0.95rem 1.5rem"
  button-on-dark-hover:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink-deep}"
  button-ghost-dark:
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0.95rem 1.5rem"
  plan-pill:
    textColor: "{colors.white}"
    typography: "{typography.data}"
    rounded: "{rounded.pill}"
    size: "3.4rem"
  plan-pill-selected:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
  maneuver-chip:
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0.8rem 1.3rem"
  maneuver-chip-selected:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.violet-night}"
  menu-chip:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.5rem 0.95rem"
  menu-chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
  destination-tab:
    textColor: "{colors.ink-soft}"
    padding: "0.95rem 0.25rem"
  destination-tab-selected:
    textColor: "{colors.ink}"
    padding: "0.95rem 0.25rem 0.95rem 0.9rem"
  nav-link:
    typography: "{typography.label}"
    textColor: "{colors.ink-deep}"
  visa-sheet:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.page}"
  address-field:
    textColor: "{colors.white}"
    rounded: "{rounded.field}"
    padding: "1rem 1.25rem"
---

# Design System: Fly Fly Club

## Overview

**Creative North Star: "Pasaporte Fly Fly"**

El sitio es un pasaporte impreso con técnicas de seguridad: cada visita es un viaje sellado. El papel blanco azulado, la tinta intaglio ultramar, los guilloches, los sellos de visado y las líneas MRZ en monoespaciada son el vocabulario. Sobre ese papel irrumpe la luz de estudio de las historias de Instagram de la marca (ultramar, violeta, magenta, celeste) en las secciones de mayor energía. El resultado es tecnológico y festivo a la vez: una documentación oficial que vibra.

La densidad es de cartel, no de folleto. Una idea visual por sección; titulares en Archivo ancho y en mayúsculas a gran escala; los datos viven en Martian Mono, pequeños y espaciados, como los campos de un documento. Las fotos son reales (cabina, sala, barra, fachada) y se tratan como ventanas recortadas en el papel o como recortes que salen del marco. Los destinos usan fotos de Wikimedia Commons con su crédito visible.

Divergencia respecto del contrato de dirección: el contrato pedía el hero sobre papel claro con guilloche ultramar; la build lo entrega sobre el degradado de estudio con guilloche blanco y halo rosado. Este documento registra la build. Lo mismo con la alternancia de fondos: el cliente pidió predominio de fondos claros, y la home envía más superficies oscuras o de degradado que claras (ver Layout).

**Key Characteristics:**
- Papel de seguridad claro alternado con navy, noche violeta y luz de estudio.
- Ultramar #0600AB como tinta de marca: titulares sobre claro, botones, pie de página.
- Lámina holográfica magenta→violeta→celeste solo en estados activos y en la acción principal.
- Tres voces tipográficas con roles estrictos: display ancho, texto humanista, datos mono.
- Motivos de pasaporte construidos en código: guilloche WebGL, sellos SVG con tinta irregular, MRZ, radar.
- Movimiento de imprenta: registro, estampa y barrido; ease-out expo, sin rebotes elásticos.

## Colors

Paleta de tinta de seguridad: un ultramar dominante, un navy profundo para texto y fondos oscuros, y una familia holográfica (magenta, violeta, celeste, rosa, lila) reservada para luz, estado y acento.

### Primary
- **Ultramar Intaglio** (`ink`): color del logotipo. Titulares display sobre fondos claros, botón sólido principal, chip activo, pie de página completo, selección de texto y barra de desplazamiento. Las sombras de los botones se tiñen con él.

### Secondary
- **Magenta Holo** (`magenta`): anillo de foco global (2px, offset 3px), hover de los botones ultramar, código y fondo tenue de la pestaña de destino activa, sello de visado del destino, precios de la carta, estrellas de la reseña.
- **Rosa Estudio** (`pink`): el acento sobre fondos oscuros. Maniobra activa del simulador, numeración de pasos, h3 de Coworking, pin y ruta del radar, hover del botón blanco y de los enlaces del pie.

### Tertiary
- **Violeta Lámina** (`violet`): tramo central de la lámina holográfica y del degradado de estudio; radiales del fondo del simulador y de la sala.
- **Celeste Cabina** (`sky`): extremo de la lámina; etiqueta "Dirección", punto "TÚ" y anillos del radar, estado "copiada" de la dirección.
- **Lila** (`lilac`): contorno de las palabras gigantes de destino, ejes del esquema de la cabina, encabezados de columna del pie.

### Neutral
- **Navy Nocturno** (`ink-deep`): texto principal sobre claro; fondo de "Cómo llegar"; base del simulador.
- **Tinta Lavada** (`ink-soft`): texto secundario, leads sobre claro, etiquetas de campo.
- **Noche Violeta** (`violet-night`): fondo de la sala; velo de la intro de la carta.
- **Papel de Seguridad** (`paper`): fondo general del documento, destinos, eventos, carta; header al hacer scroll.
- **Papel Segundo** (`paper-2`): pista de la barra de desplazamiento.
- **Hoja** (`sheet`): hoja de visado de destinos y franja de datos del hero.
- **Papel Lila** (`lilac-paper`): fondo de gastronomía; relleno de las palabras gigantes de destino.
- **Regla** (`rule`): filetes de 1px, bordes de chips y de la hoja de visado.
- **Blanco** (`white`): texto sobre oscuro y fondo de los botones sobre oscuro.

### Named Rules
**La Regla de la Lámina.** El degradado holográfico (`--holo`: magenta 0%, violeta 45%, celeste 100%, a 100°) solo aparece como borde de un control seleccionado o de la acción principal (pastilla de plan activa, botón "Reservar vuelo"). Nunca rellena una sección ni un bloque de texto.

**La Regla de la Tinta sobre Papel.** Sobre fondos claros, el titular display va en ultramar y el texto en navy; sobre fondos oscuros, ambos en blanco, con el rosa como único acento. El magenta no se usa como texto corrido.

## Typography

**Display Font:** Archivo Variable (eje de anchura `wdth`), con Archivo y sans-serif
**Body Font:** Hanken Grotesk Variable, con Hanken Grotesk y sans-serif
**Label/Mono Font:** Martian Mono Variable, con Martian Mono y monospace

**Character:** Archivo ensanchado y muy pesado da el golpe de cartel aeronáutico; Hanken Grotesk mantiene la lectura cálida y clara; Martian Mono es la voz del documento oficial: campos, códigos, coordenadas, precios y MRZ.

### Hierarchy
- **Display** (880, `wdth` 115, `clamp(2.5rem, 6vw, 5.4rem)`, interlineado 0.88, mayúsculas): h2 de cada sección. El h1 del hero sube a `clamp(2.7rem, 6.2vw, 6rem)`; los nombres de plan escalan por duración con `wdth` 118.
- **Display póster** (900, `wdth` 125, interlineado 0.8–0.85): palabra gigante del destino (lila con contorno de 2px) y h1 de la carta. Solo una por vista.
- **Title** (800, `wdth` 110–112, 1.3–1.5rem, mayúsculas): h3 de pasos, Coworking, nombre del plan en la lectura del hero, enlaces del menú móvil, lema del pie.
- **Body** (400, 1.0625rem, interlineado 1.55): texto corrido. Leads a 1.1–1.35rem en `ink-soft` (o blanco al 82–90% sobre oscuro), con medida de 30–36rem.
- **Button** (750, 1.05–1.1rem): botones y llamadas.
- **Label** (Martian Mono 400, 0.64–0.72rem, tracking 0.06–0.1em, mayúsculas): navegación de escritorio, términos de campo (dt), pies de foto, encabezados de columna, disclaimers.
- **Data** (Martian Mono 400, 0.72–0.95rem): precios, duraciones, distancias, coordenadas, horarios, códigos de país.
- **MRZ** (Martian Mono, tracking 0.24em en el hero y 0.12em en el pie, opacidad 0.35–0.62): líneas de máquina decorativas, siempre `aria-hidden`.

### Named Rules
**La Regla del Dato Mono.** Todo lo que es un dato (precio, minutos, km, coordenada, hora, código) va en Martian Mono. El texto en prosa nunca va en mono.

**La Regla del Titular Ancho.** Los titulares van en mayúsculas, Archivo con `wdth` 110 o más, peso 800 o más e interlineado 0.9 o menos (los h3 de título admiten hasta 1.05).
## Layout

Contenedor de 1440px centrado con gutter fluido (`clamp(1.25rem, 4vw, 3.5rem)`). Las secciones usan relleno vertical `clamp(5rem, 10vw, 9rem)`; los bloques internos se separan con `clamp(3rem, 6vw, 5rem)` o `clamp(4rem, 8vw, 7rem)`. Las cabeceras de sección son una rejilla de dos columnas: titular a la izquierda y lead alineado a la base a la derecha. Las composiciones son asimétricas (0.8fr/1.2fr, 0.9fr/1.1fr, 1.1fr/0.9fr) y colapsan a una columna bajo 900px.

**Ritmo de secciones (home):** Hero (luz de estudio) → Simulador (navy con radiales violeta y celeste) → Destinos (papel con pauta horizontal de 32px) → Planes (luz de estudio con velo inferior) → Gastronomía (papel lila, termina en foto a sangre) → Sala (noche violeta) → Eventos (papel, foto a sangre a la izquierda) → Cómo llegar (navy) → Pie (ultramar). **Carta:** intro fotográfica oscura → chips fijos sobre papel → platos sobre papel → bebidas en luz de estudio → pie.

**Puntos de corte observados:** 1180px (la navegación de escritorio pasa a menú), 1100px, 900px (corte principal a una columna), 760px, 520px, 420px.

### Named Rules
**La Regla de la Alternancia.** Dos secciones contiguas nunca comparten fondo. La alternancia claro / oscuro / estudio marca el paso de página del pasaporte.

## Elevation & Depth

Sistema plano en el papel; la profundidad la dan la superposición de capas, los recortes que salen del marco y la perspectiva 3D, no las tarjetas elevadas. Las sombras existen solo en objetos que se despegan del papel (botones, recortes de platos y del piloto, foto de la fachada, comparador de la sala) y son difusas, con desplazamiento vertical y extensión negativa; la mayoría van tintadas de ultramar o navy.

### Shadow Vocabulary
- **Botón holo** (`box-shadow: 0 16px 34px -14px rgb(20 0 120 / .6)`; hover `0 22px 40px -14px rgb(20 0 120 / .7)`): la acción principal del hero.
- **Botón tinta** (`box-shadow: 0 14px 28px -14px rgb(6 0 171 / .6)`): botón ultramar de gastronomía.
- **Recorte** (`filter: drop-shadow(0 30px 30px rgb(40 10 90 / .28))`): platos recortados; el piloto usa `drop-shadow(-14px 24px 24px rgb(20 0 90 / .45))`.
- **Etiqueta flotante** (`box-shadow: 0 8px 20px -10px rgb(0 3 61 / .35)`): precio de plato al pasar el cursor.
- **Objeto sobre oscuro** (`box-shadow: 0 24px 40px -20px rgb(0 0 0 / .7)` y `0 40px 80px -40px rgb(0 0 0 / .7)`): foto polaroid de la fachada y comparador de la sala.

### Named Rules
**La Regla del Objeto Despegado.** Solo lleva sombra lo que se lee como objeto físico sobre el papel. Las sombras son difusas y verticales; nunca un desplazamiento duro sin desenfoque.

## Shapes

Lenguaje de documento con esquinas suaves: hoja de visado y mapas con `clamp(14px, 1.6vw, 22px)`; fotos y video con 22px; campos (dirección) y fotos de la carta con 14px; etiquetas de dato y pies sobre foto con 6px. Todo control interactivo es una píldora (999px) o un círculo (pastillas de plan de 3.4rem, tirador del comparador de 44px). El círculo es la forma recurrente del mundo: sellos, radar, pastillas, pin. Los filetes de 1px en `rule` (o blanco al 18–25% sobre oscuro) organizan listas, campos y pasos como un formulario impreso. La foto del hero se recorta con `clip-path: inset(15% 3% 26% 17% round 22px)` para que el sujeto salga del marco.

## Components

### Buttons
- **Shape:** píldora (999px), con flecha SVG de trazo 2px cuando lleva a otra parte.
- **Holo (acción principal):** fondo blanco, texto ultramar, borde de 2px pintado con la lámina (`linear-gradient(#fff,#fff) padding-box, var(--holo) border-box`). Lleva un separador y la meta en mono (min · precio). Hover: sube 2px, texto magenta, la lámina se desplaza (`background-position` 0.9s).
- **Tinta:** fondo ultramar, texto blanco; hover a magenta y sube 2px.
- **Sobre oscuro:** fondo blanco, texto ultramar; hover a rosa con texto navy.
- **Ghost sobre oscuro:** transparente, borde blanco al 40%; hover borde blanco.
- **Reservar del header:** contorno de 1.5px en `currentColor` con icono de calendario; lleva a `/reservar`; hover relleno ultramar.
- **WhatsApp flotante:** píldora ultramar fija abajo a la derecha ("¿Dudas? Escríbenos"; solo icono bajo 620px); WhatsApp es canal de soporte y consultas, no de reserva.

### Chips
- **Maniobras del simulador:** píldora con contorno blanco al 55%; seleccionada en rosa sólido con texto violeta noche. Grupo `radiogroup` con flechas.
- **Carta:** píldora con borde `rule` y texto ultramar; activa (por IntersectionObserver) o en hover pasa a ultramar sólido. La barra es fija bajo el header (`top: 66px`) sobre papel translúcido con desenfoque de 12px.
- **Destinos en móvil:** las pestañas se convierten en píldoras desplazables; la activa es ultramar sólido.

### Cards / Containers
- **Hoja de visado:** fondo `sheet`, borde de 1px `rule`, radio de página, sin sombra. Contiene la palabra póster, el recorte fotográfico, la lista de datos y el sello.
- **Franja de datos del hero:** hoja al 95% a sangre, cuatro campos bilingües y dos líneas MRZ.
- **Fotos:** radio de 22px, hover `scale(1.04)` en 1.2s.

### Inputs / Fields
- **Pastillas de plan:** radios ocultos; círculo de 3.4rem con contorno blanco de 1.5px y número en mono; seleccionada con relleno blanco, texto ultramar y anillo de lámina. Actualiza nombre, frase y meta del botón (`aria-live`).
- **Campo de dirección:** botón con radio de 14px y borde blanco al 25%; calle en display ancho, barrio y ciudad debajo, icono de copiar en rosa. Hover rosa al 8%; estado copiado en celeste con mensaje en `role="status"`.
- **Deslizador tarde/noche:** `input range` invisible sobre dos fotos; la de noche se recorta con `clip-path` según `--cut`; línea blanca de 2px y tirador circular de 44px con flechas ultramar. Foco visible en rosa.
- **Foco global:** 2px magenta con offset de 3px.

### Navigation
- **Header fijo:** transparente sobre el hero (tono oscuro, texto blanco); al pasar 40px de scroll pasa a papel al 90% con desenfoque de 14px y filete inferior. Enlaces en Label mono con subrayado que crece desde la izquierda (0.4s). Bajo 1180px, botón de menú y panel a pantalla completa sobre papel con enlaces en Title ultramar; se cierra con Escape.
- **Pie:** fondo ultramar, lema en display, columnas con encabezado en mono lila, MRZ al 35% y créditos de fotos.

### Sello de visado (firma)
SVG circular de doble anillo con texto en anillo (Martian Mono), avión central y código o ciudad en Archivo 800. Un filtro de turbulencia desplaza el trazo y perfora la tinta para que se lea estampado. Toma el color de `currentColor`: blanco al 92% en el hero (girado −14°), magenta en destinos (girado −9°). Se estampa escalando desde 1.7–1.8 con `power4.in` en unos 0.3–0.5s.

### Tabs de destino
Lista vertical de nueve pestañas destacadas (código ISO en mono y nombre), seguida de la nota "Y muchos destinos más". Los vuelos no salen necesariamente de Cali: no se muestran distancias. Cada panel lista destino, planes que permiten elegirlo, coordenadas y cuatro puntos de interés. Al cambiar: el panel saliente sube y se desvanece (0.28s), entra la palabra póster deslizándose, el recorte sube desde 120px, los datos se escalonan y el sello se estampa. Flechas, Inicio y Fin navegan. Cada foto lleva crédito de autor y licencia CC enlazados.

### Planes por tamaño
Lista de cuatro filas a sangre en luz de estudio, de mayor a menor; el tamaño del nombre es proporcional a la duración (`--s`: 0.42, 0.56, 0.76, 1). Precio y duración en mono; "Reservar →" aparece al pasar el cursor.

### Guilloche WebGL
72 líneas de 260 puntos con senos superpuestos y relieve en leve perspectiva que se levanta bajo el cursor; color de tinta y de halo configurables por atributo (blanco y rosa claro en el hero, alfa 0.32, mezcla `screen`). Se pausa fuera de pantalla o con la pestaña oculta y dibuja un único fotograma con movimiento reducido.

### Radar de "Cómo llegar"
SVG de anillos celestes al 28%, barrido rosa de 6s, pin que late y ruta rosa que se dibuja al entrar en vista (2.2s). La foto de la fachada se apoya como polaroid girada 4°. El mapa de Google solo se carga al pulsar "Ver mapa aquí" y reemplaza al radar.

### Motion
Curva base `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` y `expo.out` en GSAP; estampa con `power4.in`; MRZ tecleada con `steps(44)`. Hover y estados entre 0.25s y 0.45s. El hero entra en secuencia (marco que se abre, piloto que sube, titular, formulario, franja, sello, MRZ) y se puede congelar con `?still`. Inclinación 3D del hero hasta 11° en Y y 7° en X, solo con puntero fino. Parallax de platos con ScrollTrigger. Con `prefers-reduced-motion`: sin intro, sin tilt, guilloche estático, cambios de destino y maniobras instantáneos, sin parallax, radar quieto con la ruta ya dibujada.

## Do's and Don'ts

### Do:
- **Do** reservar la lámina holográfica para el control seleccionado y la acción principal de cada vista.
- **Do** poner todo dato (precio, minutos, km, coordenadas, horario, código) en Martian Mono.
- **Do** alternar fondos entre secciones contiguas usando solo papel, papel lila, navy, noche violeta, ultramar o la luz de estudio.
- **Do** resolver los motivos de pasaporte (sellos, MRZ, guilloche, campos de documento) en código y con `aria-hidden` cuando son decorativos.
- **Do** mostrar el crédito de autor y la licencia CC en cada foto de destino.
- **Do** condicionar todo movimiento no esencial a `prefers-reduced-motion` y dejar un estado final estático legible.
- **Do** usar fotos reales del lugar; la cabina se explica con el video real y el esquema lleva su aviso de ilustración.

### Don't:
- **Don't** rellenar secciones, tarjetas o texto con el degradado holográfico.
- **Don't** usar la dirección ni el barrio como motivo gráfico, titular o elemento del hero; la dirección vive solo como campo interactivo en "Cómo llegar".
- **Don't** inventar datos comerciales (horarios de salida, puertas, cifras, testimonios, servicios) para llenar campos de pasaporte o MRZ.
- **Don't** usar sombras duras desplazadas ni sombras en superficies que no se despegan del papel.
- **Don't** usar glifos tipográficos como iconos; los iconos son SVG inline de trazo 2px en `currentColor`.
- **Don't** usar rebotes elásticos; el movimiento es ease-out expo o el impacto corto de la estampa.
- **Don't** poner prosa en monoespaciada ni titulares en minúscula.
