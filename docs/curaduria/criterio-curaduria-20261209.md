# Criterio de curaduría del archivo de obras · 9 de diciembre de 2026

## Principio

Una ficha se publica como obra sólo si le muestra al comprador un trabajo con alcance reconocible. Todo lo demás se conserva como registro: suma a la trayectoria del cliente, pero no ocupa una ficha propia en listados ni buscadores.

## Niveles

| Nivel | Qué es | Regla | Cómo se muestra |
|---|---|---|---|
| **A · Obra de referencia** | Obra completa | Cliente identificado, alcance con cantidades y redacción de necesidad, decisión y entrega con fuente (`casos-destacados.ts`) | Portadas, servicios, sectores y Search Console |
| **B · Obra publicada** | Intervención real con título propio | Verbo de obra (instalación, tendido, desarrollo, ingeniería, detección, cableado…) o descripción que agrega datos al título | Listado de Antecedentes, sitemap e indexación |
| **G · Trabajo continuo** | Varios registros del mismo trabajo para un cliente (meses de monitoreo, mantenimiento, etapas) | Mismo cliente y mismo título sin la fecha, dos registros o más | **Una sola ficha** con período y cantidad de intervenciones. Los registros individuales pasan a C |
| **C · Registro** | Provisión, insumo, comodato, alquiler, visita, reemplazo puntual o título genérico sin datos | Patrones de tarea menor, títulos de una o dos palabras, o título genérico repetido sin descripción | Fuera del listado y del sitemap, con `noindex`. Cuenta en «intervenciones registradas» del cliente |
| **D · Despublicar** | No es una obra: presupuesto, pedido de cotización o nota interna | «Presupuesto», «Cotizar», «hay que», «fecha de evento» | Se retira, con 410 o redirección a la ficha del cliente |

## Reglas transversales

- **Personas físicas:** el cliente se muestra como «Cliente particular». Hoy aparecen nombres propios en la lista de clientes de Inicio.
- **Cliente confidencial:** sólo puede ser B si el alcance es concreto. Con un título genérico pasa a C.
- **Nombres de cliente:** una forma canónica por organización. Por ejemplo, «Municipalidad de Guaymallén» y no también «Municipalidad Guaymallén»; «Hospital Ítalo Perrupato» y no «Hospital a Italo Perrupato»; un solo Torre Thays.
- **Sector:** toda ficha A, B o G lleva sector. «Sin sector asignado» no se muestra en público.
- **Imagen:** las fichas A llevan foto propia o aprobada. Las B pueden usar una ilustración, nunca una foto de stock presentada como si fuera de la obra.
- **Catálogo público `/geo/cases.json`:** hoy expone campos internos (`quality`, `issues`, `priority`) y su calificación no es confiable (marca como «strong-case» un cableado genérico para una persona física). Esos campos dejan de publicarse.

## Primera aplicación automática (revisar a mano antes de usar)

| Nivel | Fichas | Observación |
|---|---|---|
| A | 12 | Las obras destacadas actuales. Meta: entre 30 y 50 |
| B | 245 | 144 tienen cliente identificado y son de 2019 o posteriores. 137 necesitan redactar el alcance. 75 son de cliente confidencial |
| G | 41 | Forman 13 grupos (Cela 10, AA2000 6+3+2, La Casa del Aroma 4…), es decir, 13 fichas de trabajo continuo |
| C | 212 | 78 tareas menores, 92 sin alcance identificable y 42 títulos genéricos |
| D | 10 | Presupuestos y pedidos de cotización entre 2018 y 2020 |

Resultado: el archivo publicado pasaría de 520 fichas a unas 270 (A + B + 13 grupos), y las 520 seguirían contadas como intervenciones. Con la curaduría, la caída en los últimos años se suaviza (2021: 38, 2023: 37, 2024: 29, 2025: 22), porque desaparecen los picos de registros menores.

Las reglas son patrones de texto y se equivocan en los bordes (por ejemplo, «Scanner Kodak» quedó en B). La planilla `clasificacion-520-20261209.csv` trae nivel, motivo y acciones por ficha para corregirla a mano. `clasificar.py` deja documentada la regla aplicada.

## Decisiones de Martín (9 de diciembre de 2026)

1. **Cifra pública:** se mantiene «520 antecedentes».
2. **Registros C:** `noindex` y fuera de listados y sitemap, con la URL activa.
3. **Fichas D:** se retiran con 410.
4. **Cliente confidencial:** pasa a mostrarse como «Cliente reservado».
5. **Validación:** Martín revisa la planilla nivel por nivel antes de aplicarla.

## Impacto en indexación

Salen del sitemap unas 250 URL: 212 de C, 10 de D y 28 registros que se agrupan en G. Conviene hacerlo junto con la nueva lectura de Search Console prevista en el traspaso, para separar el efecto de la curaduría del de las 16 páginas pendientes.

## Clasificación final, revisada a mano (9 de diciembre de 2026)

La regla automática se revisó ficha por ficha. Las correcciones están en `curaduria_final.py` y el resultado en `curaduria-final-20261209.csv`.

| Nivel | Fichas | Qué se hizo |
|---|---|---|
| A · Referencia | 12 | Sin cambios. Hay 19 candidatas para cuando tengan necesidad, decisión y entrega con fuente |
| B · Publicada | 110 | Se recuperaron obras que la regla había dejado como registro (por ejemplo, 30 puestos en dos oficinas, diagnóstico de infraestructura, integración con Mercado Pago, FTTH de ITC, enlace a un helipuerto) |
| G · Trabajo continuo | 163 registros en 32 grupos | Una ficha por grupo. Por ejemplo: mantenimiento de detección de AA2000 en Mendoza, Tucumán, Jujuy y La Pampa; 20 intervenciones en el casino y hotel de Cela entre 2019 y 2025; Aeropuerto de San Juan con Procon |
| C · Registro | 218 | Provisiones, asistencias puntuales, eventos y títulos genéricos de cliente reservado |
| D · Despublicar | 17 | Presupuestos, cotizaciones, reventa y registros internos |

- Fichas públicas: 153 (A + B + una cabecera por grupo).
- Se normalizaron 16 nombres de cliente. Las personas físicas pasan a «Cliente particular» y «Cliente Confidencial» a «Cliente reservado».
- **Sectores nuevos del archivo (decisión de Martín del 9/12):** «Hotelería y turismo» reúne 31 registros (Cela, que opera el Sheraton y el casino; los hoteles Fuente Mayor; y dos obras de Kristich en ellos). «Comercio y retail» reúne 33 (La Casa del Aroma, la red de sucursales del mayorista Yaguar, dos locales comerciales, Triunfo Seguros, Camer y Eqalq). Por ahora sólo existen en el filtro del archivo y en la ficha, sin página en /sectores ni lugar en el menú.
- Las 17 fichas D no son obras. Si se retiran, el archivo queda en 503 registros, y la cifra pública de 520 los incluiría.
- UM-3065, UM-3220, UM-3238, UM-3415 y UM-3489 pasan a formar parte de un grupo o a registro. Hoy las citan Soporte 105, Consultoría 106 y las páginas de captación, así que esos enlaces hay que cambiarlos por la cabecera del grupo.
