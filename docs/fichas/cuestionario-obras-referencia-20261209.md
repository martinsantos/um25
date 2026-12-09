# Datos para completar las obras de referencia · 9 de diciembre de 2026

Las fuentes disponibles (snapshot de Directus, `catalogCasePresentation.json` y `antecedentes_completos.js`) registran sólo el título, el cliente, la fecha y, a veces, un componente. No dicen qué necesitaba el cliente ni qué se decidió. Para no inventar, esos datos tienen que venir de quien hizo la obra.

Alcanza con 1 a 3 líneas por pregunta. Si un dato no se puede publicar, indicarlo y la ficha lo omite. Las cantidades exactas (cámaras, puestos, metros) son lo que más le sirve a quien contrata.

## Preguntas por obra

1. **Necesidad.** ¿Qué problema o pedido tenía el cliente? ¿Qué no funcionaba o qué tenía que empezar a funcionar?
2. **Decisión.** ¿Qué decidió ULTIMA MILLA y por qué? Por ejemplo, el equipo elegido, la ubicación, el recorrido o una alternativa descartada.
3. **Entrega.** ¿Qué quedó instalado, probado o entregado? ¿Con qué cantidades y qué documentación?
4. **Publicación.** ¿Hay algo que no se pueda mostrar, como la ubicación exacta de una cámara o el nombre del cliente?

## Obras, en orden de uso en la web

| Ficha | Dónde se cita | Lo único que dice hoy la fuente |
|---|---|---|
| UM-3065 · Cámara de CCTV, Aeropuerto de Mendoza (AA2000, ago. 2025) | Archivo y obras relacionadas de Aeropuertos | «Cámara de CCTV». Un solo componente sin cantidad. |
| UM-3624 · Enlace punto a punto Nucete y Chalet | Industria (escena publicada) | «enlace punto a punto entre nucete y chalet» |
| UM-3238 · Servidor de backup, José Nucete e Hijos | Soporte 105 e Industria | «Servidor de Backup» |
| UM-3415 · Soporte de infraestructura, AA2000 | Soporte 105 | Título genérico de soporte |
| UM-3410 · Soporte de infraestructura, Bodega Caro | Soporte 105 | Título genérico de soporte |
| UM-3489 · Soporte de infraestructura, PROCON | Soporte 105 | Título genérico de soporte |
| UM-3373 · Soporte, Hospital Italiano | Soporte 105 | Título genérico de soporte |
| UM-3220 · Soporte, Mendoza Fiduciaria | Soporte 105 | Título genérico de soporte |
| UM-3477 · Ingeniería de corrientes débiles del hospital (PROCON-Laugero) | Consultoría 106 | «Ingeniería de corrientes débiles del hospital» |
| UM-3672 · Diagnóstico de infraestructura IT (cliente confidencial) | Consultoría 106 | Sólo la frase de plantilla del CMS |

## Para Soporte 105 en particular

La auditoría del 6/12 pide un episodio que muestre cómo se sostiene la operación. Si existe uno publicable, incluir:

- qué falla se reportó;
- cómo se diagnosticó;
- si hubo que escalar y a quién;
- cómo se cerró y en cuánto tiempo.

Puede presentarse anonimizado. No conviene publicar mejoras de disponibilidad sin una medición.

## Cómo se carga después

Cada obra completada se agrega a `src/data/propuesta/casos-destacados.ts`, con `sourceRefs` que indiquen de dónde salió cada dato (por ejemplo, «respuesta de Martín del 9/12» o el número de orden de SGI). La ficha publicada ya muestra ese bloque en `CasoEnDetalle`. El control de identidad de `publicCaseFor` impide aplicarlo si en el CMS cambia el cliente.
