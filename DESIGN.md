---
version: 15.0
name: Daedalus
description: "Mesa de producción gráfica de la Fiscalía General del Estado (Ecuador). Interfaz oscura y sobria en la que la pieza institucional es lo único brillante de la pantalla; un único rojo reservado a exportar. Modo Operate: el usuario completa una tarea; la marca vive en los detalles precisos, no en la decoración."

colors:
  canvas: "#0c0d0f"        # mesa: la superficie más oscura, detrás de la pieza
  surface: "#141518"       # columnas, barra superior
  raised: "#1c1e22"        # campos, botones neutros
  raised-2: "#262930"      # hover, segmentado activo
  line: "rgba(255,255,255,.07)"
  line-2: "rgba(255,255,255,.14)"
  ink: "#ededef"           # texto principal · 15,6:1 sobre surface
  ink-2: "#a6aab2"         # texto secundario · 7,8:1 sobre surface
  ink-3: "#878c95"         # ayudas y metadatos · 5,4:1 sobre surface (no usar sobre raised-2)
  accent: "#e5002b"        # SOLO la acción primaria (exportar) · texto blanco 4,8:1
  accent-hover: "#ff1f47"
  danger: "#ff97a5"
  danger-bg: "rgba(229,0,43,.14)"
  warn: "#f2c672"
  warn-bg: "rgba(242,198,114,.10)"
  focus: "rgba(255,255,255,.92)"
  social-blue: "#1E3781"   # fondo institucional de la adaptación 4:5 (pieza, no interfaz)

typography:
  ui: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  brand: "Montserrat"      # marca Daedalus, muestras de jerarquía y editores que imitan la pieza
  scale: { xs: 11px, sm: 12px, md: 13px, lg: 14px }   # móvil: md 15, sm 13, xs 12; campos 16 (sin zoom en iOS)
  weights: { regular: 400, medium: 500, semibold: 600 }

spacing: [4, 8, 12, 16, 24, 32]
rounded: { sm: 6px, md: 8px, pill: 999px }
size:
  button: 34px             # botones generales; 44px en móvil
  tool-button: 36px        # barras de formato; 44px con puntero táctil
  top-bar: 44px            # 90px en móvil (marca + conmutador en dos filas)
  tab-bar: 58px            # navegación inferior móvil
motion: { duration: 140ms, easing: "cubic-bezier(.23,1,.32,1)", reduced: "prefers-reduced-motion: sin transiciones" }
---

# Daedalus · DESIGN.md

Sistema de diseño de la interfaz de Daedalus 15. Fuente de verdad de los tokens: `css/daedalus.css` (bloques 1–2 copiados de Titulares 14.5.0; bloque «Armazón común» añadido en 15.0). Este documento explica **qué** existe y **por qué**; el CSS manda en los valores.

> Las piezas institucionales (plantillas SVG, Montserrat/Raleway de la pieza, azul #1E3781, logo FGE) **no son parte de este sistema**: tienen sus propias reglas y no se tocan.

## Overview

Daedalus es una mesa de trabajo, no una web. Se entra directamente al espacio de trabajo, se elige el producto en la barra superior y se compone. Tres principios:

1. **La pieza manda.** La mesa (`canvas`) es lo más oscuro; la pieza es lo único claro y grande de la pantalla. Nada compite con ella: ni colores, ni tarjetas, ni sombras.
2. **Cada producto, la distribución que necesita.** La coherencia está en los componentes y el comportamiento, no en obligar a todos a tener tres columnas.
3. **Lo que se va a generar se dice donde se decide.** La medida de la pieza junto al selector de formato; qué archivos salen, en la etiqueta del botón de exportar. Sin paneles de estadísticas ni explicaciones permanentes.

## Colors

- **Escalera de superficies** `canvas → surface → raised → raised-2`. No se salta peldaños: un campo va en `raised` sobre `surface`; su hover, en `raised-2`.
- **Texto** en tres niveles. `ink-3` solo para ayudas y metadatos sobre `surface` o `canvas` (sobre `raised-2` baja de 4,5:1).
- **Acento rojo** solo para la acción primaria (exportar). Nunca para estados, selección, iconos ni decoración. Un botón rojo por pantalla.
- **Selección y estado activo**: inversión (`ink` de fondo, `#111` de texto). Es el mismo lenguaje en segmentados activos fuertes, palabras de corte de Titulares y botones de formato pulsados.
- **Semánticos**: `warn` y `danger` solo en avisos (`.note.warn`, `.note.error`), siempre con icono además del color.

## Typography

- Interfaz en la fuente del sistema (`ui`): es una herramienta, no una marca. Escala 11/12/13/14 px, pasos de 1,08–1,2.
- Montserrat (`brand`) solo donde imita la pieza: la marca Daedalus, el editor de líneas de Titulares, el editor de Condolencias y las muestras Regular/Bold/Black de su barra.
- Cifras de medida con `font-variant-numeric: tabular-nums` (`1080 × 803 px`).
- Títulos de sección en 13 px seminegrita; sin rótulos sobre títulos ni numeraciones decorativas.

## Layout

### Retícula por producto (≥ 900 px)

| Producto | Columnas | Por qué |
|---|---|---|
| Titulares | Contenido · Pieza · Propiedades (plegable) | Hay elementos que seleccionar y ajustar (titular, secundario, banda, foto, marca). |
| Comunicados | Contenido · Pieza | No hay propiedades que ajustar: el documento se define por su texto. |
| Condolencias | Contenido · Pieza | La jerarquía se aplica en la barra del editor; no queda nada para un inspector. |

- Columna de contenido: `clamp(340–380px, 24–32vw, 420–500px)`; «Ampliar» la lleva a `min(760px, 56vw)` para leer y editar textos largos sin perder la pieza.
- La pieza se escala para caber a lo ancho (documentos largos se recorren con scroll) y entera en 4:5 y en los formatos fijos de Titulares.

### Espaciado
Escala 4/8/12/16/24/32. Secciones separadas por un filete (`line`) y 16 px de aire; nunca tarjetas dentro de columnas.

## Elevation & Depth

Plano. La profundidad la dan las superficies (escalera de color) y los filetes. La única sombra es la de la información emergente (`0 4px 14px rgba(0,0,0,.45)`), que flota sobre todo. La pieza no lleva sombra: solo un filete de 1 px.

## Shapes

Radios 6 px (botones, segmentos) y 8 px (campos, grupos de herramientas). Píldora solo para chips de selección de Titulares. Iconos de trazo 1,75 px, 16 px (18 px en barras de formato), dibujados en SVG: nunca glifos Unicode ni emoji.

## Components

### Barra superior
Marca a la izquierda, **conmutador de producto** centrado (segmentado), versión a la derecha. En móvil, el conmutador baja a una segunda fila a todo el ancho.

### Botones
- `.btn` neutro (`raised`), `.btn.quiet` transparente, `.btn.primary` rojo (exportar). Altura 34 px, 44–48 px en móvil.
- La etiqueta de exportar dice qué sale: «Exportar original y 4:5», «Exportar original», «Descargar 1:1», «Los 3 formatos».

### Segmentados (`.seg`)
Conmutador, formatos de la pieza, Provincia/Marca, navegación. Fondo `canvas`, activo en `raised-2`. Un formato no disponible se desactiva y explica por qué al pasar el puntero (p. ej., 4:5 en documentos de 1350 px o más).

### Barra de formato (`.fmtBar`) · componente común
Un único componente para todos los editores de Daedalus. Cada producto aporta **solo sus herramientas**; el aspecto y el comportamiento son los mismos. Referencia: la barra de Comunicados.

**Anatomía.** Grupos (`.fmtGroup`) con fondo `canvas` y filete, separados por 6 px; dentro, botones de herramienta (`.tbtn`). Orden: herramientas del producto · **Alineación** · **Historial** (siempre el último, a la derecha). Si la barra no cabe en una fila, se parte antes de Alineación (`.fmtBreak`, con *container queries* según el ancho que necesita cada barra): la segunda fila es siempre Alineación + Historial, nunca el historial solo.

| Producto | Grupos de herramientas | Historial |
|---|---|---|
| Comunicados | Negrita · Viñetas, Lista numerada · Sangría, Doble sangría · Alineación | Deshacer · Rehacer (pila nativa del texto) |
| Condolencias | Regular · Bold · Black · Alineación | Deshacer · Rehacer (historial propio: la pila nativa no ve los cambios de jerarquía ni de alineación) |

Solo entran herramientas que la plantilla del producto sabe componer. Condolencias no tiene cursiva, listas, alineaciones ni colores porque su motor no los compone.

**Botón de herramienta (`.tbtn`).**
- 36 × 36 px; 44 × 44 px con puntero táctil o en móvil. Radio 6 px.
- Contenido de 18 px en `ink` (nunca gris: debe leerse como botón): icono SVG de trazo 1,75, o la muestra tipográfica (`.tweight`).
- Hover `raised-2`; pulsado `scale(.96)`; desactivado al 38 %; foco con anillo `focus`.
- **Activo**: `aria-pressed="true"` → inversión (`ink` de fondo, `#111` de contenido), el mismo lenguaje que el resto de selecciones.
- Etiqueta accesible (`aria-label`) e información emergente (`data-tip`: «Nombre · detalle · atajo»), que aparece a los 350 ms y solo con puntero fino.

**Muestras de peso (`.tweight`, Condolencias).** La misma «A» en Montserrat Regular, Bold y Black, en la fuente que usa la pieza. En la plantilla, el Black es más grande que el resto (40 px frente a 24 px), así que su «A» también lo es (22 px frente a 18 px): así se distingue del Bold de un vistazo.

**Alineación (grupo común).** Izquierda · Centrar · Derecha · Justificar, con los iconos de líneas convencionales. Se aplica al párrafo activo o a todos los párrafos que toca la selección; cada párrafo conserva la suya, así que se pueden mezclar en un documento. La alineación de la plantilla es el valor por defecto y **no se escribe**: Comunicados = justificado (última línea a la izquierda); Condolencias = centrado. El botón activo es la alineación del párrafo del cursor (en Condolencias, ninguno si la selección mezcla varias). La selección se conserva. Ambos motores la reproducen en el PNG:
- Comunicados: marca al inicio de la línea, antes de la de lista (`[izquierda] `, `[centro] `, `[derecha] `, `[justificado] `), leída por `js/productos/comunicados/alineacion.js` sin cambiar el parser. El exportador dibuja cada palabra donde la pone el DOM. En viñetas y números centrados o a la derecha, el marcador acompaña al texto.
- Condolencias: `data-align` en el bloque del editor; el motor de layout coloca cada línea (izquierda en 50 px, derecha en 1030 px, justificado repartiendo el hueco entre los espacios salvo en la última línea del bloque o antes de un salto).

**Comportamiento común.**
- `role="toolbar"`: una parada de tabulación; las flechas, Inicio y Fin recorren los botones.
- Pulsar no roba la selección (se evita el `mousedown`). En táctil, si un toque la mueve, se repone la última selección del editor antes de aplicar.
- Estado activo en vivo: Comunicados, el formato de la línea del cursor y la negrita si el cursor está dentro de un par; Condolencias, el peso de la selección, o ninguno si mezcla varios.
- Atajos: Ctrl/⌘+B (negrita / Bold), Ctrl/⌘+Z deshacer, Ctrl/⌘+Y o ⇧Ctrl/⌘+Z rehacer.
- Comunicados escribe las marcas del parser (`*negrita*`, `- `, `1. `, `> `, `>> `), y volver a pulsar las quita. Condolencias aplica las clases `regular`, `bold` y `black` que lee su motor.

**Para añadir una barra nueva:** el marcado es `<div class="fmtBar" role="toolbar" data-for="<producto>">` con sus `.fmtGroup` y un grupo `.history` al final. El teclado, la conservación de la selección y la información emergente los aporta `js/shell/shell.js`.

### Campos
`.field` (una línea), `textarea.pasteBox`, `.richBox` (editable). Fondo `raised`, borde transparente; hover con filete; foco con borde claro. 16 px en móvil.

### Fecha (`.dateField`)
Común a Comunicados y Condolencias. Muestra la fecha en formato institucional («28 de noviembre de 2026») con icono de calendario; todo el campo abre el calendario nativo. «Hoy» aparece solo cuando la fecha no es la de hoy. Por defecto, la fecha local del dispositivo; una fecha elegida se conserva al cambiar de producto durante la sesión y no se guarda. Nunca se convierte desde texto ISO con `new Date('AAAA-MM-DD')` (UTC).

### Avisos (`.note`)
Solo cuando hay algo que decir: errores del lector, sugerencias de producto («Parece un comunicado · Cambiar a Comunicados · Ignorar»). Nunca cambian nada por sí solos. El estado de exportación queda vacío hasta que ocurre algo.

### Inspector (solo Titulares)
Plegable a una tira vertical que dice qué está seleccionado. Capas, controles deslizantes con valor numérico, acciones de restablecer.

### Navegación móvil
Barra inferior: Contenido · Pieza · Composición en Titulares; Contenido · Pieza en documentos. Se oculta mientras se escribe.

## Do's and Don'ts

### Do
- Dejar que la pieza sea lo más claro y grande de la pantalla.
- Decir la consecuencia en el propio control (medida, archivos, formato no disponible y por qué).
- Usar la inversión para «activo/seleccionado» en todos los componentes.
- Dar a cada control táctil 44 px y a cada botón de icono una etiqueta accesible.
- Probar cada cambio en 1440, 1100 y 390 px, y con las pruebas de regresión en verde.

### Don't
- No usar el rojo fuera de la acción primaria.
- No añadir inspectores, contadores o explicaciones que no cambien una decisión.
- No duplicar un control en dos sitios.
- No usar glifos («•», «1.») como iconos ni texto gris como botón.
- No animar para decorar: solo transiciones de estado de 140 ms.
- No guardar contenido institucional en `localStorage` ni en ningún otro sitio.
- No tocar plantillas, tipografías ni medidas de las piezas.

## Responsive Behavior

| Ancho | Cambios |
|---|---|
| ≥ 1280 px | Titulares con 3 columnas e inspector abierto; documentos con 2 columnas |
| 900–1279 px | Titulares empieza con el inspector plegado; columnas más estrechas; conmutador junto a la marca |
| < 900 px | Una pantalla cada vez con navegación inferior; barra superior en dos filas; controles de 44 px; campos de 16 px; zonas seguras (`env(safe-area-inset-*)`) |

## Decisiones de 15.0 (rediseño)

- **Editor de Comunicados**: se mantiene el texto con marcas en lugar de un editor enriquecido. El texto es la fuente exacta del parser (lo que se ve en el editor es lo que se exporta), conserva el deshacer nativo, el teclado móvil y el pegado de WhatsApp sin riesgos, y la vista previa en vivo, al lado, muestra el resultado real. La barra marca el formato activo para que las marcas no haya que recordarlas. Un editor enriquecido queda como evolución futura si se valida su fidelidad con el banco de pruebas.
- **Inspectores de documento eliminados**: no tenían herramientas; la información útil se movió a la barra de la pieza y al botón de exportar.
- **Plantilla oculta** mientras exista una sola.

## Estado

Sistema definitivo de **Daedalus 15.0**, publicado el 28-11-2026 (etiqueta `v15.0.0`). Cualquier cambio de componente se registra aquí antes de implementarse y se valida con `_pruebas_composicion/pruebas.html` (204 OK con «Ambas»).
