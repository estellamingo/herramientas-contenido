# Daedalus 15.0 — Documento de transferencia

> **Para una nueva sesión de Claude Code:** lee este documento completo antes de tocar código. Es autosuficiente: no dependas del historial de conversaciones anteriores. Estado a **28 de noviembre de 2026**: **Daedalus 15.0 publicado en producción** (https://estellamingo.github.io/herramientas-contenido/, etiqueta `v15.0.0`). Desarrollo cerrado; `main` y `dev/daedalus-15` apuntan al mismo commit.

---

## 1. Qué es Daedalus

Daedalus es una suite web interna de la **Fiscalía General del Estado (FGE, Ecuador)** para producir piezas gráficas institucionales sin depender de diseño. Tiene tres productos:

| Producto | Qué produce | Página 14.5.0 (respaldo) |
|---|---|---|
| **Titulares** | Piezas para redes sociales (1:1, 4:5, 9:16) a partir de los mensajes de WhatsApp del redactor, con fotografía y provincia o marca del caso | `titulares-14.5.0.html` |
| **Comunicados** | Comunicado institucional (imagen para correo) con alto adaptable al texto, más adaptación 4:5 | `comunicado-14.5.0.html` |
| **Condolencias** | Imagen de condolencias con jerarquía tipográfica aplicada a mano, más adaptación 4:5 | `condolencias-14.5.0.html` |

Principios no negociables:
- **Todo se procesa en el navegador.** Sin servidores, sin servicios externos, sin IA.
- **Nunca se inventa ni reescribe contenido editorial.** La herramienta compone lo que el redactor escribe.
- El contenido puede ser **sensible** (casos judiciales): no se sube a ningún sitio ni se versionan textos reales.

---

## 2. Estado de producción

- **Repositorio:** `https://github.com/estellamingo/herramientas-contenido`
- **Producción:** GitHub Pages (compilación «legacy» desde `main`, raíz). URL: **https://estellamingo.github.io/herramientas-contenido/**
- **Versión publicada:** **14.5.0**, commit **`f8b22dd`** en `main` («Titulares 14.5.0: nueva interfaz y biblioteca completa de marcas»), publicado el 27-11-2026 por avance rápido desde `a4b4d68`.
- **Punto de restauración:** etiqueta **`respaldo-antes-titulares-14.5.0`** → `a4b4d68` (versión 14.4.x con 38 marcas), publicada en origin.
- `version.json` → `"version": "14.5.0"`.

### Ramas y commits relevantes

| Referencia | Commit | Qué es |
|---|---|---|
| `main` | `f8b22dd` | Producción 14.5.0. **No tocar** sin autorización explícita. |
| `dev/daedalus-15` | sale de `f8b22dd` | **Rama de desarrollo de Daedalus 15.0** (esta). No se fusiona con `main` hasta aprobación. |
| `respaldo-antes-titulares-14.5.0` (etiqueta) | `a4b4d68` | Restauración previa a 14.5.0 |
| `d9ebd00` | — | «DAEDALUS V14.4.3 — 30 MARCAS» (histórico) |
| `dev/titulares-composicion` | `f8b22dd` | Rama local antigua del rediseño de Titulares (solo en el equipo original; ya integrada en `main`) |

---

## 3. Arquitectura actual (14.5.0)

Sitio estático, sin compilación. Archivos principales **de 14.5.0** (en 15.0 la app es `index.html`, sección 9; las páginas antiguas se renombraron a `*-14.5.0.html` y sus nombres originales redirigen a `index.html?p=…`):

```
index.html                 Portada con 3 tarjetas (Comunicados, Titulares, Condolencias) → se eliminará en 15.0
titulares.html             Titulares completo en un solo archivo (≈1.670 líneas: CSS + HTML + JS)
comunicado.html            Comunicados (usa js/app.js, js/core/*, js/exporters/exporter.js, css/styles.css)
condolencias.html          Condolencias (usa js/condolencias.js; CSS en línea)
js/app.js                  Comunicados: init, selector de plantilla, getCurrentData
js/core/templateStore.js   Comunicados: config y SVG de la plantilla (SVG incrustado)
js/core/parser.js          Comunicados: parser de marcas (*negrita*, viñetas, listas, sangrías)
js/core/engine.js          Comunicados: setupTemplate, renderContent, updateLayoutHeight
js/exporters/exporter.js   Comunicados: DaedalusExporter (original + 4:5, ZIP o compartir)
js/condolencias.js         Condolencias: editor, computeCondolenciasLayout, render y exportación
config.json                Plantilla fge-comunicado (medidas, tipografía, barra)
assets/templates/          fge-comunicado.svg, condolencias-base.svg  (PLANTILLAS INSTITUCIONALES — NO ALTERAR)
assets/fonts/              Montserrat y Raleway (.otf) + css/fonts.css
assets/marcas/             38 PNG + catalogo.json + README_BIBLIOTECA.txt
assets/vendor/jszip.min.js JSZip local (sin CDN)
assets/icons/, manifest.webmanifest, service-worker.js (desactivado: se autodesregistra)
version.json               Versión y lista de cambios
LEEME_*.txt, ESTRUCTURA_V12.txt  Notas históricas de versiones
package.json, server.js, metadata.json  Restos de otra plataforma (express). NO se usan en GitHub Pages.
```

**Caché:** el service worker está desactivado a propósito (cada página lo desregistra). Las versiones de caché se gestionan a mano con `?v=` en las URLs (`?v=1300`, `?v=1442`, `?v=1455` en Comunicados/Condolencias). Al cambiar un JS/CSS hay que subir su `?v=`.

**Almacenamiento (Titulares):** prefijo `STORAGE_PREFIX` = `''` si la ruta empieza por `/herramientas-contenido` (producción) y `'dev_'` en cualquier otro origen (local). Claves: `daedalus_recent_brands_v10`, `daedalus_brand_sync_date_v103` (localStorage) y la base IndexedDB `daedalus-brand-library` (almacén `brands`). **Mantener esta separación dev/prod.**

---

## 4. Cómo funcionan los tres productos

### 4.1 Titulares (`titulares.html`)
- **Entrada:** el redactor pega los mensajes de WhatsApp en «Texto del redactor». `parseRedactor()` extrae provincia, titular (negrita hasta los dos puntos), secundario e «IG» con dos párrafos (bullets). Tolera cabeceras de WhatsApp (iOS y Android), texto sin asteriscos, NBSP, caracteres invisibles, horas con dos puntos, etc. `applyBox()` vuelca el resultado en los campos y emite avisos.
- **Motor:** Canvas 2D propio. Formatos fijos **1:1 (1080×1080), 4:5 (1080×1350), 9:16 (1080×1920)**. Márgenes de 70 px, líneas equilibradas, banda adaptativa detrás del bloque de texto, zonas seguras. Logo FGE solo en 1:1; mayúsculas y bullets en 4:5. `render()` dibuja la vista; `renderForExport(fmt)` devuelve el PNG (`fmt` = `square` | `portrait` | `story`).
- **Interfaz (aprobada en 14.5.0):** tres columnas — Contenido (izquierda: editor ampliable, fotografía, identificación, biblioteca de marcas integrada) · Pieza (centro: lienzo, selector de formato, exportación) · Propiedades (derecha: inspector plegable con capas Titular/Secundario/Banda/Fotografía; anchos, cortes de línea tocando palabras, opacidad de banda, posición del bloque, escala y encuadre de la foto).
- **Manipulación directa:** arrastrar la foto, la marca (con tiradores de escala) y el bloque de texto. Tiradores táctiles ampliados en móvil.
- **Identificación:** **Provincia por defecto**. «Marca del caso» abre la biblioteca y solo se activa cuando se elige una marca (`selectLibraryBrand` → `brandLoaded`); cancelar mantiene el estado anterior; volver a Provincia recupera la provincia reconocida; «Limpiar» (`resetIdentification`) vuelve a Provincia y quita la marca. Controlado por `setIdentificationMode()`.
- **Biblioteca de marcas:** `loadBrandCatalog()` carga `assets/marcas/catalogo.json` (**38 marcas, la referencia**) y añade desde IndexedDB solo las marcas extra subidas manualmente (podando duplicados). Recientes en localStorage. «Actualizar biblioteca» sincroniza.
- **Exportación:** PNG del formato activo o ZIP con los 3; en móvil, compartir (Web Share).
- **Móvil:** tres pantallas (Contenido · Pieza · Ajustes) con barra inferior (`setPanel()`); «Ajustar» abre Composición con el elemento seleccionado.

### 4.2 Comunicados (`comunicado.html` + `js/`)
- **Entrada:** cuerpo en texto con marcas: `*negrita*`, `-` o `•` viñetas, `1.` listas numeradas, `>` sangría y `>>` doble sangría; firma; fecha; selector de plantilla (solo existe `fge-comunicado`). La sintaxis solo se explica en un texto de ayuda.
- **Motor:** DOM. El texto es HTML colocado sobre el SVG de la plantilla (incrustado en `templateStore.js`, medidas en `config.json`). Raleway 21/25,8 justificado, color #333; firma 18 px peso 900 azul #293170 en mayúsculas; fecha 18 px. El alto crece con el texto (mínimo 357,52) y la barra lateral degradada (#2264cd → #8fd1e7) se alarga.
- **Exportación (`DaedalusExporter`):** rasteriza el SVG y redibuja el texto del DOM palabra a palabra con `getClientRects` (`drawDomText`). Genera el **original** y, si el alto < 1350, una **adaptación 4:5 (1080×1350) centrada sobre azul #1E3781** (`createSocialCanvas`). ZIP en escritorio, compartir en móvil.
- **Problemas conocidos:** a 1440 px el lienzo (1080 px) no se escala y aparece desplazamiento horizontal; en móvil la pieza queda ≈730 px por debajo del formulario; barra superior distinta y restos de tema claro en `css/styles.css`.

### 4.3 Condolencias (`condolencias.html` + `js/condolencias.js`)
- **Entrada:** fecha y un editor `contenteditable`. El usuario selecciona fragmentos y aplica **Regular / Bold / Black** (`applyStyle`); deshacer con `execCommand`.
- **Motor:** `computeCondolenciasLayout()` mide en canvas y es la **única fuente de verdad** para la vista DOM y la exportación. Texto centrado: Regular 24/34, Bold 24/34, Black 40/48; bloques separados 32 px; lazo a 20 px del texto y 30 px de margen inferior. Cabecera y pie se recortan de `assets/templates/condolencias-base.svg`.
- **Exportación:** igual que Comunicados (original + 4:5 sobre azul), pero dibujando desde el layout calculado. Código de exportación **duplicado casi literal** del de Comunicados (`isMobile`, `downloadBlob`, `canvasToBlob`, `createSocialCanvas`, `shareOrDownload`).
- **Móvil:** pieza ≈750 px por debajo del formulario.

### 4.4 Similitudes y diferencias
- **Común:** tipografías, JSZip, patrón «generar → ZIP o compartir», adaptación 4:5 sobre azul.
- **Distinto de verdad:** modelo de contenido (WhatsApp estructurado / texto con marcas / jerarquía aplicada a mano), tipo de lienzo (formatos fijos con foto / documento de alto variable) y controles de composición (solo Titulares).
- **Deuda:** tres barras superiores distintas, enlaces «Ir a…» cruzados, avisos de sintaxis como texto fijo, versiones `?v=` manuales.

Análisis completo: `_pruebas_composicion/unificacion/ANALISIS_UNIFICACION.md`.

---

## 5. Dirección aprobada para Daedalus 15.0

Aprobada por el responsable del proyecto el 27-11-2026: **Propuesta A — Conmutador de producto**, con la **detección de contenido de la propuesta C como sugerencia no invasiva**.

Daedalus 15.0 debe incorporar:
1. **Un único espacio de trabajo.** Sin portada: se entra directamente al espacio de trabajo.
2. **Conmutador** Titulares · Comunicados · Condolencias (control segmentado en la barra superior; en móvil, segunda fila). Cambiar es instantáneo y **cada producto conserva su borrador**.
3. **Interfaz y sistema de diseño compartidos** (los de Titulares 14.5.0).
4. **Paneles de contenido y composición adaptados a cada producto** (contenido, formatos, inspector y botones de exportación cambian en el sitio).
5. **Detección opcional del tipo de contenido:** al pegar, un aviso que no bloquea («Parece un comunicado · Cambiar»). Nunca cambia de producto sola. Heurística de referencia en `c_contenido.html` (`detect()`): provincia + «IG» → Titulares; fórmula de condolencias → Condolencias; resto → Comunicados.
6. **Controles visuales de formato para Comunicados:** barra Negrita · Viñeta · Lista · Sangría · Doble que **escribe las marcas que el parser ya entiende** (no cambia el motor). Referencia: `mdApply` en `unificacion/shared.js`.
7. **Experiencia móvil cohesionada:** la navegación inferior Contenido · Pieza · Ajustes de Titulares para los tres productos.
8. **Motores de renderizado independientes integrados mediante adaptadores.**
9. **Conservación íntegra de las 38 marcas.**
10. **Conservación de todas las funcionalidades y composiciones gráficas aprobadas.**

### Decisiones de diseño aprobadas (vigentes)
- Tema oscuro; la «mesa» (`--bg #0c0d0f`) es lo más oscuro para que la pieza mande.
- Acento rojo institucional `--accent #e5002b` solo para la acción primaria (exportar).
- Tipografía de interfaz del sistema (`--font-ui`); Montserrat solo para la marca. Escala 11/12/13/14 px.
- Espaciado 4/8/12/16/24/32; radios 6/8; botones de 34 px; iconos de trazo 1,75.
- Retícula de tres áreas: Contenido · Pieza · Propiedades; inspector plegable; editor ampliable.
- Movimiento corto (140 ms, `cubic-bezier(.23,1,.32,1)`), respeta `prefers-reduced-motion`.
- Zonas seguras (`env(safe-area-inset-*)`) y tamaños táctiles en móvil.
- Tokens completos: `:root` de `titulares.html` y `_pruebas_composicion/unificacion/shared.css`.

### Qué se comparte y qué es propio
- **Compartido:** barra superior con conmutador, retícula, lienzo con selector de formato, inspector plegable, botones, segmentados, campos, avisos, iconos, barra de exportación (secundario + primario rojo), estado de exportación, navegación móvil, exportación común (ZIP, compartir, adaptación 4:5).
- **Titulares:** caja de WhatsApp con lector, foto, identificación y biblioteca, formatos 1:1/4:5/9:16, inspector de elementos y manipulación directa.
- **Comunicados:** cuerpo con barra de formato, firma, fecha, plantilla; formatos Original/4:5; inspector de documento (alto resultante, salidas).
- **Condolencias:** editor con jerarquía Regular/Bold/Black, fecha; formatos Original/4:5; inspector con el estilo del texto seleccionado y las salidas.

### Skills de diseño utilizados
`impeccable` (dirección, crítica y pulido de la interfaz), `frontend-design` (dirección estética e intencionalidad) y `ui-ux-pro-max` (pautas de UX, accesibilidad y responsive). Para seguir: los mismos; `mobile-native` para el pulido móvil y `webapp-testing` para pruebas.

---

## 6. Arquitectura propuesta para la unificación

Se evaluaron cuatro alternativas (detalle en `ANALISIS_UNIFICACION.md`): contenedor con iframes (descartada: tres interfaces dentro de un marco), varias páginas con el mismo armazón (riesgo bajo, pero recarga y lógica triplicada), **una aplicación con módulos por producto (elegida)** y reescribir un motor común (descartada: riesgo para la fidelidad gráfica).

**Una sola aplicación con armazón compartido y un adaptador por producto:**

```
index.html (app)                      ← armazón: barra + conmutador, retícula, inspector, exportación, móvil
├─ css/daedalus.css                   ← sistema de diseño común (tokens de Titulares 14.5.0)
├─ js/shell/                          ← conmutador, borradores por producto, navegación móvil, detección
├─ js/export/social.js                ← exportación común: ZIP/compartir, adaptación 4:5 azul (deduplicada)
└─ js/productos/
   ├─ titulares/     adaptador + motor actual extraído de titulares.html SIN cambios de lógica
   ├─ comunicados/   adaptador + js/core/* y exporter actuales (IDs de DOM encapsulados)
   └─ condolencias/  adaptador + js/condolencias.js actual (IDs de DOM encapsulados)
```

Contrato de adaptador (orientativo):
```js
{ id, nombre, formatos:[{id,label,size}],
  montarContenido(el, borrador), montarInspector(el, borrador),
  montarLienzo(el), render(borrador, formato),
  exportar(borrador, formato) → Promise<Blob[]>,   // usa la exportación común
  detectar?(texto) → puntuación }
```

Reglas: los motores se reutilizan tal cual; solo se mueven y se aíslan sus selectores. Ningún cambio de medidas, tipografías ni plantillas.

---

## 7. Funcionalidades que deben conservarse (lista de control)

**Titulares:** lector de WhatsApp con todas sus tolerancias y avisos; tres formatos y sus reglas; foto (cargar, sustituir, escala, encuadre, arrastre); Provincia/Marca con el flujo descrito en 4.1; biblioteca de 38 marcas + extras IndexedDB + recientes + «Actualizar biblioteca»; inspector (anchos, cortes manuales, opacidad de banda, posición del bloque); tiradores de marca; guías; exportar formato o ZIP; compartir en móvil; editor ampliable; inspector plegable; Limpiar.

**Comunicados:** sintaxis completa (`*negrita*`, `-`/`•`, `1.`, `>`, `>>`); firma en mayúsculas; fecha; alto adaptable y barra lateral; exportación original + 4:5 cuando alto < 1350; ZIP/compartir; nombres de archivo actuales.

**Condolencias:** Regular/Bold/Black sobre selección; deshacer; fecha; layout único para vista y exportación; cabecera y pie del SVG; original + 4:5; ZIP/compartir.

**General:** funcionamiento sin conexión una vez cargado; nada sale del navegador; separación `dev_`/producción en almacenamiento.

---

## 8. Restricciones técnicas y gráficas

- **No alterar las plantillas institucionales** (`assets/templates/*.svg`, `config.json`, SVG de `templateStore.js`, logo FGE).
- **No cambiar los resultados de exportación** de ningún producto (comprobar con píxeles).
- **No cambiar el motor de composición de Titulares ni el lector de WhatsApp.**
- **No perder ni renombrar marcas.** `catalogo.json` es la referencia; cada PNG nuevo necesita su entrada.
- **Sin servicios externos, sin CDN, sin IA, sin analítica.** JSZip y fuentes son locales.
- **GitHub Pages estático:** sin compilación obligatoria; rutas relativas; carpetas que empiezan por `_` no se publican (Jekyll), por eso las herramientas de prueba están en `_pruebas_composicion/`.
- Rendimiento y móvil: iOS Safari y Android Chrome son objetivo; probar a 1440, 1100 y 390 px.
- **No versionar contenido institucional real** (textos de casos, nombres, capturas de WhatsApp, fotos). Los datos de prueba son ficticios.
- Historial: commits normales, **nunca `push --force`**, punto de restauración (etiqueta) antes de publicar.

---

## 9. Estado actual del desarrollo

- ✅ Análisis de los tres productos (código + uso real) — `ANALISIS_UNIFICACION.md`.
- ✅ Tres prototipos navegables (A, B, C) con el sistema de diseño compartido — `_pruebas_composicion/unificacion/`.
- ✅ Dirección aprobada: A + detección de C.
- ✅ Rama `dev/daedalus-15` creada desde `f8b22dd`, con prototipos, análisis, pruebas y referencias.
- ✅ **28-11-2026 (Windows): implementación de 15.0, tareas 1–7 y 9–10 de la sección 10.** `index.html` es la app unificada:
  - `css/daedalus.css` (CSS de Titulares 14.5.0 literal + armazón), `js/shell/shell.js` (conmutador, vista Original/4:5 y escala de documentos, barra de formato de Comunicados, inspectores, detección al pegar).
  - `js/productos/titulares/titulares.js`: scripts de `titulares.html` copiados literalmente (cero cambios de lógica).
  - Comunicados: usa `js/core/*` y `js/app.js` sin cambios; exportador propio en `js/productos/comunicados/exporter.js` (mide el texto sin escala en la posición canónica 410,72 → salida idéntica a 14.5.0 a cualquier tamaño de ventana).
  - Condolencias: copia en `js/productos/condolencias/condolencias.js` con IDs aislados (`conDateInput`, `conArtboard`).
  - `js/export/social.js`: exportación común de documentos (4:5 azul, ZIP, compartir).
  - Las páginas 14.5.0 siguen intactas como respaldo con otro nombre: `titulares-14.5.0.html`, `comunicado-14.5.0.html`, `condolencias-14.5.0.html` (y sus JS). `titulares.html`, `comunicado.html` y `condolencias.html` redirigen al producto en `index.html?p=…`, conservando parámetros y ancla.
- ✅ **28-11-2026: rediseño de la interfaz** (auditoría en `_pruebas_composicion/unificacion/AUDITORIA_DISENO_15.md`, sistema en **`DESIGN.md`**): Comunicados y Condolencias a dos columnas sin inspector; barras de formato nuevas con estado activo e historial; fecha común (`js/shell/fecha.js`); medida y salidas junto al formato y en el botón de exportar. Titulares sin cambios (capturas idénticas píxel a píxel).
- Capturas antes/después (contenido ficticio, solo locales): `bash _pruebas_composicion/capturar.sh <carpeta>` → `_pruebas_composicion/capturas/<carpeta>/`.
- ✅ **28-11-2026: alineación por párrafo** (izquierda, centro, derecha, justificado) en Comunicados y Condolencias, reproducida en los PNG.
- ✅ **28-11-2026: publicado en producción** tras la aprobación del responsable (sección 14): 204 OK, 38 marcas verificadas, enlaces antiguos redirigidos.
- ⏳ Recomendado: prueba en dispositivos reales (iOS Safari, Android Chrome); solo se verificó con emulación móvil.

Los prototipos **no componen en vivo**: muestran exportaciones reales de 14.5.0 como imágenes estáticas (`unificacion/img/`). La biblioteca del prototipo sí lee el `catalogo.json` real (38 marcas).

### Archivos de desarrollo versionados en esta rama (`_pruebas_composicion/`)

| Ruta | Para qué |
|---|---|
| `saveserver.py` | Servidor local sin caché; acepta `POST /__save?dir=&name=` para guardar PNG |
| `pruebas.html` | **Ejecutor de regresión en el navegador** (lector + 21 PNG, comparación píxel a píxel). Multiplataforma |
| `harness.js` | Banco de pruebas: 7 casos gráficos ficticios y 20 pruebas del lector; `applyCase`, `shootAll`, `runParseTests` |
| `referencias_14.5.0/` | 21 PNG de referencia generados con 14.5.0 (`f8b22dd`) y los casos ficticios |
| `shot.html` | Envoltorio de capturas de `titulares-14.5.0.html` por parámetros (`?fmt=`, `&photo=1`, `&panel=`, `&w=&h=`) |
| `unificacion/` | Prototipos A/B/C (`a_conmutador.html`, `b_piezas.html`, `c_contenido.html`), `shared.css`, `shared.js`, `frame.html`, `img/`, `ANALISIS_UNIFICACION.md` |
| `hojas/unificacion_{A,B,C}.png` | Hojas de presentación de las tres propuestas |
| `shoot_unif.sh`, `hojas_unif.py` | Capturas y hojas de los prototipos (**solo macOS**: ruta de Chrome y fuente SFNS) |
| `prototipos/` | Prototipos del rediseño de Titulares 14.5.0 (ya integrados; solo referencia) |

En `unificacion/shared.js` están reutilizables para la implementación: `PRODUCTS` (formatos, etiquetas de exportación, paneles por producto), `mdApply` (barra de formato de Comunicados), `styleApply` (jerarquía de Condolencias), `openLibrary`, `mountMobileNav`, `workspaceHTML`.

**Quedaron fuera a propósito** (solo en el equipo original): capturas y salidas de pruebas antiguas con textos reales (`legacy*`, `nuevo*`, `ref`, `ui*`, `caso_real`, `validacion`…), copias intermedias de `titulares.html` (`versiones/`, `titulares_antes.html`) y la imagen suelta `FGE_Carrusel_01_07_v4.png`. Nada de eso es necesario: las versiones anteriores están en el historial de git.

---

## 10. Tareas pendientes y orden recomendado

Cada fase termina con pruebas en verde y un commit en `dev/daedalus-15`.

1. **Referencias de Comunicados y Condolencias.** Antes de mover nada, ampliar `harness.js`/`pruebas.html` con 3–4 casos ficticios por producto (corto, largo, con listas/sangrías; con Black) y guardar sus PNG (original y 4:5) generados con 14.5.0 en `referencias_14.5.0/`. Sin esto no hay forma de demostrar fidelidad.
2. **Sistema de diseño y armazón.** `css/daedalus.css` (tokens y componentes de Titulares 14.5.0, partiendo de `unificacion/shared.css`) y el armazón de la app: barra con conmutador, retícula, inspector plegable, barra de exportación, navegación móvil, borrador por producto (en memoria; `localStorage` solo con prefijo `dev_`/prod y sin guardar texto sensible salvo decisión explícita).
3. **Exportación común.** Extraer a un módulo la adaptación 4:5 azul, ZIP y compartir, idéntica a la actual (verificar con píxeles).
4. **Adaptador de Comunicados.** Reutilizar `js/core/*` y el exportador; encapsular IDs; barra de formato visual (`mdApply`); escalar el lienzo para eliminar el desplazamiento horizontal a 1440 px.
5. **Adaptador de Condolencias.** Reutilizar `js/condolencias.js` (layout como única fuente de verdad); barra Regular/Bold/Black en el panel de contenido; estilo de la selección en el inspector.
6. **Adaptador de Titulares.** Extraer el script de `titulares.html` a módulo **sin cambiar la lógica**; mismos 41 resultados en `pruebas.html`.
7. **Detección no invasiva** al pegar (aviso con «Cambiar»; nunca automático).
8. **Móvil** (390 px, iOS/Android): Contenido · Pieza · Ajustes para los tres productos; teclado, zonas seguras, compartir.
9. ✅ **Entrada única:** `index.html` es la app; los nombres antiguos redirigen a `index.html?p=…` y las páginas 14.5.0 quedan como `*-14.5.0.html`.
10. **Versión:** `version.json` → `15.0.0` con su lista de cambios; subir los `?v=` de todo lo modificado.

---

## 11. Pruebas de regresión disponibles

**Titulares (automáticas):** abre `http://127.0.0.1:8811/_pruebas_composicion/pruebas.html` y pulsa «Ejecutar pruebas» (o añade `?auto=1`). Resultado esperado: **41 OK** (20 del lector + 21 PNG con 0 píxeles distintos; tolerancia ±2 por canal) y «Todo correcto». Verificado el 27-11-2026 sobre `f8b22dd`.
- «Generar referencias» sobrescribe `referencias_14.5.0/`: **solo** si se aprueba un cambio gráfico intencionado (nunca para «arreglar» una prueba que falla).
- La pestaña debe estar visible: los navegadores frenan los temporizadores en pestañas ocultas (el banco ya sustituye `requestAnimationFrame` por `setTimeout`).

**Comunicados y Condolencias (automáticas):** `harness_docs.js`, 4 casos ficticios por producto (original y 4:5), en el mismo `pruebas.html`. El selector «Versión» prueba las páginas 14.5.0, la app (`index.html`) o ambas (`?target=both&auto=1`). Resultado esperado con «Ambas»: **204 OK** (57 en las páginas 14.5.0, 57 de exportación en la app y 90 de interfaz: también alineación, con medición de los PNG exportados, de la app: fecha, barras de formato, selección, historial y distribución, en `harness_ui.js`).

**Referencias por plataforma:** el antialiasing del texto difiere entre macOS y Windows. `referencias_14.5.0/` es la línea base de macOS (solo Titulares); `referencias_14.5.0_win/` la de Windows (los tres productos), generada con el código de `f8b22dd`. `pruebas.html` elige la carpeta según el sistema (`?ref=` la fuerza). Las de Comunicados dependen además de la densidad de pantalla (Windows: generadas a 1,25; el ejecutor la muestra): con otra densidad, 14.5.0 y la app fallan igual entre sí. En macOS faltan las referencias de Comunicados y Condolencias: generarlas con «Generar referencias de Comunicados y Condolencias» (usa siempre las páginas 14.5.0).

**Manual (cada fase):** 1440, 1100 y 390 px; exportar en los tres productos; Provincia ↔ Marca; biblioteca con 38 marcas; móvil real (iOS y Android) antes de publicar.

---

## 12. Clonar y arrancar desde Windows

Requisitos: **Git for Windows** y **Python 3** (desde python.org o Microsoft Store; el lanzador `py` viene incluido). Navegador: Chrome o Edge.

```powershell
git clone https://github.com/estellamingo/herramientas-contenido.git
cd herramientas-contenido
git switch dev/daedalus-15
git log --oneline -3
```

Arrancar el servidor local (desde la raíz del repositorio):

```powershell
py _pruebas_composicion\saveserver.py . _pruebas_composicion 8811
```

(Si `py` no existe, usa `python` en su lugar.) Abre:
- App local: `http://127.0.0.1:8811/` (`?p=titulares|comunicados|condolencias`) · 14.5.0: `http://127.0.0.1:8811/titulares-14.5.0.html`
- Prototipos: `http://127.0.0.1:8811/_pruebas_composicion/unificacion/a_conmutador.html` (también `b_piezas.html`, `c_contenido.html`)
- Pruebas: `http://127.0.0.1:8811/_pruebas_composicion/pruebas.html`

Notas:
- Sirve **siempre desde la raíz** y por `http://127.0.0.1` (no abras los HTML con doble clic: `file://` rompe `fetch` y el catálogo de marcas).
- En local el almacenamiento usa el prefijo `dev_`: no se mezcla con producción.
- Al hacer commits en Windows, conviene `git config core.autocrlf input` para no convertir finales de línea en todos los archivos.
- Para iniciar Claude Code: abre la carpeta del repositorio y pide que lea `CONTEXTO_DAEDALUS_15.md`.

---

## 13. Criterios de aceptación de Daedalus 15.0

1. Se abre directamente en el espacio de trabajo; no hay portada.
2. El conmutador cambia entre los tres productos sin recargar; cada uno conserva su borrador.
3. Una sola barra superior, un solo sistema visual (tokens de 14.5.0) en los tres productos.
4. Paneles de contenido, formatos, inspector y exportación adaptados a cada producto.
5. Detección al pegar: sugiere sin cambiar nada por sí sola; se puede ignorar.
6. Comunicados tiene barra visual de formato que produce exactamente las marcas actuales.
7. Móvil: Contenido · Pieza · Ajustes en los tres productos; sin desplazamiento horizontal; la pieza visible sin desplazar 700 px.
8. Escritorio a 1440 y 1100 px sin desplazamiento horizontal (incluido Comunicados).
9. `pruebas.html`: **41 OK** en Titulares; referencias de Comunicados y Condolencias idénticas a 14.5.0.
10. Biblioteca con **38 marcas** del catálogo, extras de IndexedDB, recientes y sincronización.
11. Todas las funciones de la sección 7 funcionan.
12. Sin peticiones a dominios externos (comprobar en la pestaña Red).
13. Probado en iOS Safari y Android Chrome reales.

---

## 14. Publicación y reversión

**Nada se publica sin autorización explícita del responsable.** 15.0 se publicó el 28-11-2026 siguiendo estos pasos (punto de restauración `respaldo-antes-daedalus-15.0` = `f8b22dd`, versión publicada `v15.0.0`). Para futuras versiones:

1. Pruebas en verde en `dev/daedalus-15`; `version.json` en `15.0.0`; `?v=` actualizados.
2. Comprobar marcas: `catalogo.json` tiene 38 entradas (o más) y cada una tiene su PNG en `assets/marcas/`.
3. Actualizar con `main` (`git fetch origin` y `git merge origin/main` en la rama de desarrollo) y repetir pruebas si hubo cambios (p. ej., marcas nuevas subidas a `main`).
4. Punto de restauración: `git tag respaldo-antes-daedalus-15.0 origin/main` y `git push origin respaldo-antes-daedalus-15.0`.
5. Integrar en `main` (fusión normal o avance rápido) y `git push origin main`. **Nunca `--force`.**
6. Esperar el despliegue de GitHub Pages (pestaña Actions o Settings → Pages) y verificar en producción: carga, los tres productos, 38 marcas, exportaciones, móvil.

**Reversión** (sin reescribir historia): `git revert -m 1 <commit de fusión>` (o `git revert <commits>` si fue avance rápido) y `git push origin main`. Alternativa de emergencia: restaurar los archivos desde la etiqueta (`git checkout respaldo-antes-daedalus-15.0 -- .`), commit y push. Para volver a 14.5.0 la referencia es `f8b22dd`; antes de 14.5.0, la etiqueta `respaldo-antes-titulares-14.5.0`.
