# Daedalus como una sola aplicación — análisis y propuestas

Base: producción 14.5.0 (f8b22dd). Nada de esto modifica los módulos ni producción.

## 1. Los tres productos, según el código y el uso real

| | Titulares | Comunicados | Condolencias |
|---|---|---|---|
| Archivos | `titulares.html` (todo en uno) | `comunicado.html`, `js/app.js`, `js/core/{templateStore,parser,engine}.js`, `js/exporters/exporter.js`, `css/styles.css` | `condolencias.html`, `js/condolencias.js` |
| Entrada | Mensajes de WhatsApp pegados; lector automático (provincia, titular, secundario, IG) | Cuerpo en texto con marcas: `*negrita*`, `-`/`•` viñetas, `1.` listas, `>` y `>>` sangrías; firma; fecha; selector de plantilla (hay 1) | Fecha y editor `contenteditable`; el usuario selecciona fragmentos y aplica Regular / Bold / Black; deshacer con `execCommand` |
| Motor | Canvas 2D: composición tipográfica propia (líneas equilibradas, banda adaptativa), foto, provincia o marca | DOM: el texto es HTML sobre el SVG de la plantilla (`fge-comunicado`, incrustado en `templateStore.js`); el alto crece con el texto y la barra lateral se alarga | Medición en canvas como «fuente única de verdad» (`computeCondolenciasLayout`) que alimenta la vista DOM y la exportación; cabecera y pie recortados del mismo SVG |
| Lienzo | 3 formatos fijos: 1080×1080, 1080×1350, 1080×1920 | 1080 × alto variable (≥ 357,5) | 1080 × alto variable |
| Reglas gráficas | Márgenes 70 px, logo solo en 1:1, mayúsculas y bullets en 4:5, banda adaptativa, zonas seguras | Texto Raleway 21/25,8 justificado, firma 18 px 900 azul #293170, fecha 18 px, barra degradada #2264cd→#8fd1e7, márgenes fijos | Texto centrado: Regular 24/34, Bold 24/34, Black 40/48; bloques separados 32 px; lazo a 20 px del texto y 30 px de margen inferior |
| Exportación | PNG por formato o ZIP con los 3; en móvil, compartir | Original + adaptación 4:5 (centrado sobre azul #1E3781) si el alto < 1350; ZIP en escritorio, compartir en móvil. El texto se redibuja palabra a palabra desde la posición DOM | Igual que Comunicados (original + 4:5 azul), pero dibujando desde el layout calculado |
| Controles | Inspector, saltos de línea, anchos, bloque, banda, foto y marca directas, biblioteca de 38 marcas | Solo campos y un texto de ayuda con la sintaxis | Barra de 4 botones y texto de ayuda con medidas |
| Móvil | Diseñado: tres pantallas, barra inferior, gestos táctiles | La pieza queda debajo del formulario (≈ 730 px de desplazamiento); lienzo escalado con `transform` | Igual: pieza a ≈ 750 px; vista escalada |
| Escritorio | Tres columnas aprobadas | A 1440 px el lienzo no se escala (1080 px fijos): aparece desplazamiento horizontal | Escala bien |

**Lo que ya comparten:** tipografías (Montserrat, Raleway), JSZip, el patrón «generar → ZIP o compartir», y la adaptación 4:5 sobre azul institucional, que está **duplicada casi literalmente** en `exporter.js` y `condolencias.js` (también `isMobile`, `downloadBlob`, `canvasToBlob`).

**Lo que de verdad es distinto:** el modelo de contenido (texto estructurado de WhatsApp, texto con marcas, texto con jerarquía aplicada a mano), el tipo de lienzo (formatos fijos con foto frente a documentos de alto variable) y los controles de composición (solo Titulares los tiene).

**Deuda visible:** tres barras superiores distintas, restos del tema claro en `styles.css`, enlaces «Ir a…» cruzados, avisos de sintaxis como texto fijo, y versiones de caché (`?v=1300`, `?v=1442`, `?v=1455`) gestionadas a mano.

## 2. Qué se comparte y qué queda propio de cada producto

Compartido (sistema de Titulares 14.5.0): barra superior con el conmutador de producto, retícula de tres áreas (contenido · pieza · propiedades), lienzo con selector de formato, inspector plegable, botones, segmentados, campos, avisos, iconografía de trazo 1,75, tipografía de interfaz del sistema, colores y espaciados, barra de exportación (secundario + primario rojo), estado de exportación, navegación móvil inferior (Contenido · Pieza · Ajustes), zonas seguras y comportamiento del teclado.

Propio de cada producto:
- **Titulares:** caja de WhatsApp con lector, foto, identificación y biblioteca de marcas, formatos 1:1/4:5/9:16, inspector de elementos y manipulación directa.
- **Comunicados:** cuerpo con barra de formato que escribe las marcas que el motor ya entiende, firma, fecha, plantilla; formatos Original/4:5; inspector de documento (alto resultante, salidas, estructura).
- **Condolencias:** editor con jerarquía Regular/Bold/Black, fecha; formatos Original/4:5; inspector con el estilo del texto seleccionado y las salidas.

## 3. Arquitectura

| Alternativa | Cómo | A favor | En contra |
|---|---|---|---|
| 1. Contenedor con iframes | Una página con el conmutador que carga cada página actual en un iframe | Cero cambios en los módulos | No es una experiencia cohesionada: tres interfaces distintas dentro de un marco; doble navegación; peor en móvil. Es justo lo que no se quiere. |
| 2. Varias páginas con un mismo armazón | Cada producto sigue en su HTML, pero todos adoptan el mismo sistema (CSS común) y la misma estructura; cambiar de producto navega y guarda el borrador | Riesgo bajo, motores intactos, compatible con GitHub Pages | Recarga al cambiar; lógica de interfaz repetida tres veces |
| **3. Una aplicación con módulos por producto (recomendada)** | Un solo `index.html` con el armazón compartido (barra, lienzo, inspector, exportación, móvil) y un **adaptador por producto** que declara sus formatos, su panel de contenido, su inspector y su `render/export`. Los motores actuales se reutilizan casi tal cual | Experiencia única, cambio instantáneo conservando borradores, un solo sistema de diseño, exportación común (ZIP, compartir, 4:5) | Requiere extraer el código de Titulares de su HTML y aislar los ID del DOM de Comunicados y Condolencias. Se hace por fases |
| 4. Reescribir un motor común | Un solo motor de composición para todo | Uniformidad | Alto riesgo para la fidelidad gráfica aprobada; innecesario |

**Plan por fases (alternativa 3):** 1) sistema de diseño en un CSS común y armazón de la app; 2) Comunicados y Condolencias como módulos (motores intactos, ID de DOM encapsulados, exportación 4:5 común); 3) Titulares como módulo, extrayendo su script sin cambiar el motor; 4) `index.html` pasa a ser la app. Las páginas actuales siguen publicadas durante la transición como respaldo. Validación en cada fase con las pruebas de píxel (Titulares) y nuevas referencias PNG para Comunicados y Condolencias.

## 4. Tres propuestas de interfaz (prototipos navegables)

Abrir con el servidor local (puerto 8811):
- A · Conmutador de producto — `/_pruebas_composicion/unificacion/a_conmutador.html`
- B · Piezas abiertas — `/_pruebas_composicion/unificacion/b_piezas.html`
- C · Contenido primero — `/_pruebas_composicion/unificacion/c_contenido.html`

Las piezas son exportaciones reales de 14.5.0 (imágenes estáticas: el prototipo no compone en vivo). La biblioteca muestra las 38 marcas del catálogo publicado.

**A · Conmutador de producto.** Un solo espacio de trabajo. El producto se elige en un segmentado de la barra superior; contenido, formatos, inspector y botones de exportación cambian en el sitio. Cada producto conserva su borrador. En móvil, el conmutador ocupa una segunda fila y se mantiene la navegación Contenido · Pieza · Ajustes.
- Ventajas: el modelo más simple y rápido; siempre visible qué producto está activo; un clic para cambiar; encaja con la arquitectura por adaptadores.
- Límites: una pieza por producto a la vez.

**B · Piezas abiertas.** Modelo de documentos: varias piezas abiertas en pestañas (por ejemplo, el titular y el comunicado de la misma noticia). «Nueva pieza» abre un menú con los tres productos. En móvil, un selector de piezas sustituye a las pestañas.
- Ventajas: trabajar varias piezas en paralelo sin perder ninguna.
- Límites: más estado que gestionar (cerrar, guardar, nombres); en el uso diario de una pieza cada vez añade complejidad; el producto activo es menos evidente.

**C · Contenido primero.** Se empieza pegando el texto; Daedalus propone el producto según su estructura (provincia + IG → Titulares; fórmula de condolencias → Condolencias; el resto → Comunicados) y explica por qué. El producto se puede cambiar desde el mismo panel. También se puede empezar eligiendo el producto.
- Ventajas: el menor número de pasos cuando el texto llega por WhatsApp.
- Límites: depende de una detección que puede equivocarse (habría que mostrarla siempre y poder corregirla); la pantalla de inicio añade un paso a quien ya sabe qué quiere hacer.

## 5. Recomendación

**A como base**, con dos aportes: de C, la detección como **sugerencia no bloqueante** al pegar («Parece un comunicado · Cambiar»), y de B, la conservación de un borrador por producto (ya incluida en A). La arquitectura 3 por fases permite llegar ahí sin tocar los motores ni la fidelidad gráfica, publicando en GitHub Pages en cada etapa con las páginas actuales como respaldo.
