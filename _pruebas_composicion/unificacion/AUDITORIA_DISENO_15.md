# Auditoría de diseño · Daedalus 15.0 (antes del rediseño)

28-11-2026 · Rama `dev/daedalus-15` (commit `cd18a25`) · Modo Impeccable: **Operate** (herramienta de producción, el usuario completa una tarea).
Método: `impeccable audit` + `critique`, `interface-design`, `web-design-guidelines`, `ui-ux-pro-max`. Capturas de referencia: `_pruebas_composicion/capturas/antes/` (contenido ficticio). Medidas sobre el código y el render a 1440, 1100 y 390 px.

## Puntuación (Impeccable)

| # | Dimensión | Nota | Hallazgo principal |
|---|---|---|---|
| 1 | Accesibilidad | 2 | Barras de formato sin estado `aria-pressed`, sin navegación con flechas en `role=toolbar`; glifos Unicode («•», «1.») como iconos; `--text-3` sobre `--raised-2` = 4,31:1 |
| 2 | Rendimiento | 4 | Sin trabajo innecesario; motores sin cambios |
| 3 | Tematización | 3 | Tokens de 14.5.0 bien usados; algunos colores sueltos en el armazón |
| 4 | Responsive | 2 | Botones de formato de 28 px en escritorio y texto de 12 px; en móvil la pestaña «Composición» lleva a un inspector sin herramientas en Comunicados y Condolencias |
| 5 | Integridad | 2 | Controles duplicados (Condolencias), estadísticas sin función, explicaciones técnicas permanentes, campo de fecha libre |
| | **Total** | **13/20** | **Aceptable: trabajo significativo pendiente** |

## Hallazgos por gravedad

**P1 · Condolencias: jerarquía duplicada.** Regular/Bold/Black aparece en la barra sobre el editor y otra vez en el inspector. Dos lugares para la misma acción, ninguno con estado activo claro en la barra. → una sola barra con estado activo (`aria-pressed`) y tamaño táctil.

**P1 · Comunicados: barra de formato ilegible.** Botones de 28 px, texto de 12 px en `--text-2`, sin fondo ni borde: se leen como texto decorativo. «•» y «1.» son glifos, no iconos. Sin deshacer/rehacer. → botones de icono dibujados (trazo 1,75 como el resto), 36 px (44 px táctil), grupos separados, información emergente con nombre y atajo, estado activo según la línea del cursor.

**P1 · Inspectores de documento sin herramientas.** Comunicados: plantilla (una sola opción), tamaño, salidas, recuento de párrafos/viñetas/listas/sangrías y una chuleta de sintaxis permanente. Condolencias: estilos duplicados, tamaño, bloques, salidas. Nada de eso ayuda a decidir; ocupan 352 px que el lienzo necesita. → sin inspector en documentos: dos columnas (Contenido · Pieza). La información útil (alto del original y si habrá 4:5) pasa a la barra de la pieza y a la etiqueta del botón de exportar.

**P2 · Fecha como texto libre.** Se escribe a mano, sin calendario, sin «hoy» y con riesgo de formatos distintos. → sistema de fecha común: hoy por defecto (fecha local del dispositivo), formato institucional, calendario nativo, «Hoy», compartido entre productos durante la sesión.

**P2 · Plantilla con una sola opción.** Un desplegable sin elección posible es ruido. → se oculta mientras haya una sola plantilla (sigue existiendo para el motor).

**P2 · Móvil: tercera pestaña vacía en documentos.** «Composición» abre un inspector de solo lectura. → la navegación inferior muestra solo Contenido · Pieza en Comunicados y Condolencias.

**P2 · Editor de Comunicados con marcas en bruto.** Ver «Decisiones» en `DESIGN.md`: se conserva el texto con marcas (es la fuente exacta del parser) y la vista previa en vivo es la representación visual; la barra marca el formato activo en la línea del cursor.

**P3 · Estado «Listo» permanente** junto a la exportación: información sin valor hasta que hay un resultado. → vacío hasta que algo ocurre.

**P3 · Contraste de `--text-3` sobre `--raised-2`** (4,31:1). → no usar `--text-3` para texto sobre `--raised-2`.

## Lo que funciona (mantener)

- Mesa oscura y lienzo protagonista; acento rojo reservado a exportar.
- Conmutador de producto claro y sin recarga; borradores conservados.
- Titulares: manipulación directa, inspector contextual, editor ampliable. No se toca.
- Escalas de espaciado y tipografía coherentes; movimiento corto y con `prefers-reduced-motion`.

## Acciones (aplicadas en este rediseño)

1. `distill`: quitar inspectores de documentos, duplicados y estadísticas.
2. `layout`: distribución por producto (3 columnas en Titulares, 2 en documentos).
3. `harden` + `adapt`: barras de formato táctiles y accesibles; navegación móvil por producto.
4. `clarify`: etiquetas de exportación que dicen qué se va a generar; fecha institucional.
5. `polish`: estados, foco, información emergente, contraste.
