# Sistema visual del sitio (diciembre de 2026)

Reglas de composición de www.ultimamilla.com.ar. Los valores viven en `src/styles/um-type.css`;
ningún componente declara tamaños, pesos ni colores de texto por fuera de estas variables.

## Tipografía: UM Sans 2

Los seis roles de la guía pública (`/estilo/fuente`, «Sistema de estilos»), escritorio / celular:

| Rol | Variable | Tamaño | Peso | Interlineado | Uso |
|---|---|---|---|---|---|
| Impacto | `--um-t-impacto` | 64 / 44 px | 700 | 1,08 | Un solo título por página (h1) |
| Título | `--um-t-titulo` | 40 / 32 px | 600 | 1,15 | Título de sección (h2); título de nota del Blog |
| Subtítulo | `--um-t-subtitulo` | 28 / 26 px | 600 | 1,22 | Título de tarjeta, de grupo y cifras |
| Bajada | `--um-t-bajada` | 24 / 22 px | 400 | 1,42 | Texto que sigue a un título de página o sección |
| Cuerpo | `--um-t-cuerpo` | 22 / 20 px | 400 | 1,62 | Párrafos; medida máxima `--um-medida` (65 caracteres) |
| Interfaz | `--um-t-interfaz` | 18 px | 500 | 1,38 | Navegación, botones, etiquetas, datos, tablas, enlaces de acción |

- El énfasis dentro de un texto es peso 600. No hay otros pesos: 400, 500, 600 y 700.
- Los títulos no llevan interletrado negativo ni versales con tracking decorativo.
- Un título nunca es más chico que el párrafo que encabeza.
- Las cifras de tablas y fichas usan `font-variant-numeric: tabular-nums`.
- Única excepción de tamaño: la barra inferior del celular usa `--um-t-interfaz-compacta` (16 px) en
  pantallas de menos de 380 px, porque las cuatro etiquetas no entran a 18 px.

## Espacios

Una escala: `--um-e1` 4, `--um-e2` 8, `--um-e3` 12, `--um-e4` 16, `--um-e5` 24, `--um-e6` 32,
`--um-e7` 48, `--um-e8` 72, `--um-e9` 96 px.

- Aire vertical de sección: `--um-sec` (72 px en celular, 96 px en escritorio), arriba y abajo.
- Entre el título de sección y su contenido: `--um-sec-cabecera` (32 / 48 px).
- Entre un título y su bajada: `--um-e4`. Entre párrafos: `--um-e5`. Entre tarjetas: `--um-e5` o `--um-e6`.
- No quedan columnas vacías: si un bloque tiene poco contenido, ocupa menos alto o comparte fila.

## Superficies y contraste

| Superficie | Fondo | Texto | Secundario | Etiquetas |
|---|---|---|---|---|
| Negro | `--um-negro` | `--um-tinta` (17:1) | `--um-tinta-2` (11:1) | `--um-tinta-3` (6:1) |
| Carbón | `--um-carbon` | `--um-tinta` | `--um-tinta-2` (10:1) | `--um-tinta-3` (5,8:1) |
| Papel | `--um-papel` | `--um-papel-tinta` (15:1) | `--um-papel-tinta-2` (8,5:1) | `--um-papel-tinta-2` |

- Las secciones alternan negro y carbón (`.sec--carbon`). El papel se reserva para evidencia:
  cifras, documentos de obra y el cierre de una ficha.
- Todo texto cumple 4,5:1; el cuerpo, 7:1. El rojo `--red` no se usa como color de texto
  (para texto, `--red-text`).
- El rojo de marca marca una sola cosa por pantalla: el punto del título, la pestaña activa o
  la flecha de un enlace de acción.

## Botones y enlaces

- Acción principal: `.btn` (fondo claro sobre superficies oscuras), rol Interfaz, peso 600, alto mínimo 52 px.
  Igual en escritorio y en celular. Una sola por sección.
- Acción secundaria: enlace de texto peso 600 con subrayado.
- Enlace de acción («Ver obra», «Ver las 153 obras»): rol Interfaz, peso 600, flecha `→` para destinos
  internos y `↗` sólo cuando abre otra página de documentos o un sitio externo.
- Enlace dentro de un párrafo: subrayado, mismo peso que el texto.
- Área táctil mínima: 44 × 44 px.

## Tarjeta de obra

Una sola anatomía, en este orden:

1. Imagen, proporción `--um-card-ratio` (3:2), `object-fit: cover`.
2. Cliente — rol Interfaz, `--um-tinta-2`.
3. Título de la obra — rol Subtítulo, hasta tres renglones.
4. Hasta dos cifras — número en Subtítulo, etiqueta en Interfaz.
5. Un enlace de acción, siempre abajo.

- Relleno `--um-card-pad`, separación interna `--um-card-gap`.
- Las tarjetas de una misma fila tienen el mismo alto; el enlace queda alineado abajo.
- En celular la imagen va arriba y ocupa el ancho; no hay miniaturas de 100 px junto a títulos largos.
- Ninguna tarjeta queda con zonas vacías: si no hay cifras, la tarjeta es más baja.
- Las listas densas (clientes, obras relacionadas, resultados de búsqueda) usan filas, no tarjetas: título en Interfaz 600 y datos en Interfaz.
- El archivo completo usa la tarjeta de obra en dos columnas en escritorio y filas compactas (miniatura a la izquierda) en celular: con más de cien obras, una tarjeta por pantalla triplica el recorrido.

## Estructura de página

- Un foco por sección: un título, una idea, una acción.
- Una página no muestra las mismas obras en más de una sección.
- El contenido editorial del Blog no lleva bloques promocionales ni llamados intercalados.
