# Plan de agenda del Blog orientada a obras · 7/12/2026 al 17/01/2027

Documento de trabajo, 9/12/2026. Sólo lectura: nada de esto está aplicado en el CMS. Lo aprueba Martín antes de tocar la agenda.

## Resumen

1. De las 44 posiciones programadas (ids 542 a 585), **17 se mantienen** (5 ya publicadas entre el 7 y el 9/12, y 12 pendientes que caen casi todas en fin de semana o feriado), **9 se reorientan** y **18 se reemplazan**.
2. Entran **18 notas nuevas**, una por cada turno reemplazado, a partir del lunes 14/12. Salen 17 en días hábiles y N18 el sábado 19/12, por ser tema de temporada. Por línea: 6 de detección de incendios, 4 de redes y fibra, 4 de seguridad electrónica, 2 de energía para IT y 2 de telecomunicaciones. Se suman 3 reorientadas de telecomunicaciones y energía.
3. Sectores de las 27 notas con obra (18 nuevas y 9 reorientadas): Hotelería y turismo 1 (N1, UM-3090) y Comercio y retail 2 (N6, UM-3099, y la 582, UM-3479). El resto se reparte así: Aeropuertos 6, Salud 6, Industria 4, Gobierno 4, Bodegas 2 y Constructoras 2.
4. Quedan enlazadas **27 obras distintas** de `geo/cases.json`, todas verificadas contra los 153 casos publicados. Cada nota nueva o reorientada enlaza una sola obra y un servicio (/servicios/101 a 108).
5. De las 12 pendientes que se mantienen, 11 caen en fin de semana o feriado y la 547 sale el jueves 10/12, sin margen para cambiarla. La 550 (DNS para sucursales, redes) cumple el criterio. **Nueve** (561, 562, 563, 564, 569, 577, 578, 584 y 585) son software genérico: quedan sólo por el tope de 18 notas nuevas. Son candidatas a una segunda tanda o a liberar el turno si Martín lo decide.

Estado comprobado el 9/12/2026 a las 15:20 (Mendoza) con una consulta HTTP pública: las notas 542 a 546 responden 200 y la 547 responde 404. Fuera de las 44 también salió el 8/12 la nota 586 («Debian corrige el kernel…»). No se cuenta en este plan.

---

## 1. Revisión de las 44 notas programadas

Criterio aplicado:

- **Mantener**: la nota ya salió, demuestra criterio técnico útil para quien compra infraestructura, o está a menos de tres días y no hay margen para cambiarla.
- **Reorientar**: mismo turno y mismo tema. El enfoque se ajusta para abrir o cerrar con una obra real, y se agrega su enlace y el del servicio.
- **Reemplazar**: nota de software genérico sin obra relacionada, o tema lejano para un comprador de infraestructura. Su turno lo toma una nota nueva de la sección 2.

Servicios: 101 Redes · 102 Seguridad electrónica · 103 Telecomunicaciones · 104 Software · 105 Soporte · 106 Consultoría · 107 Detección de incendios · 108 Energía para IT.

| Id | Fecha | Hora | Título programado | Servicio · sector | Estado al 9/12 | Recomendación | Motivo / obra |
|---|---|---|---|---|---|---|---|
| 542 | lun 7/12 | 07:00 | Qué probar antes de mover una aplicación a IA local | 104 | Publicada | Mantener | Ya salió. |
| 543 | lun 7/12 | 12:00 | Qué podés recuperar de un proyecto con una copia Git | 104 · 105 | Publicada | Mantener | Ya salió. |
| 544 | lun 7/12 | 17:00 | Qué cuesta realmente mover un tablero de BI | 104 · 106 | Publicada | Mantener | Ya salió. |
| 545 | mar 8/12 | 12:00 | Qué comprobar antes de unir las cuentas de dos aplicaciones con OpenID Connect | 106 · 104 | Publicada | Mantener | Ya salió. |
| 546 | mié 9/12 | 12:00 | Cómo saber si un aviso de Prometheus merece despertar a alguien | 105 | Publicada | Mantener | Ya salió. |
| 547 | jue 10/12 | 17:00 | Qué conservar al migrar las carpetas compartidas de una pyme | 104 | Pendiente | Mantener | Sale mañana. No hay margen para cambiarla. |
| 548 | vie 11/12 | 12:00 | Una prueba de Wi-Fi de invitados antes de abrirlo al público | 101 | Pendiente | Reorientar (ligero) | Cerrar con el caso de Wi-Fi para un evento con público: [UM-3213](https://www.ultimamilla.com.ar/antecedentes/3213/servicio-de-infraestructura-wifi-para-evento-empreton-2022-camara-de-comercio-industria-y-agricultur). Si no se llega en dos días, sale como está. |
| 549 | sáb 12/12 | 17:00 | Qué cambia si el calendario de turnos usa CalDAV | 104 | Pendiente | Mantener | Fin de semana y sin margen de cambio. |
| 550 | dom 13/12 | 12:00 | Cómo separar el DNS interno del público sin confundir a las sucursales | 101 | Pendiente | Mantener | Criterio útil para redes de varias sedes. |
| 551 | lun 14/12 | 12:00 | Cómo entregar actualizaciones de Windows sin duplicar cada descarga | 105 | Pendiente | Reemplazar | Software genérico. Entra N1 (incendios, hotel y casino). |
| 552 | mar 15/12 | 17:00 | Cuánto trabajo requiere conservar un archivo de correo al mudar de proveedor | 105 | Pendiente | Reemplazar | Software genérico. Entra N6 (redes, retail). |
| 553 | mié 16/12 | 12:00 | Qué se puede comprobar con un lector de códigos de barras antes de cambiar el inventario | 104 | Pendiente | Reemplazar | Sin obra relacionada. Entra N10 (portería y CCTV). |
| 554 | jue 17/12 | 12:00 | Cómo comprobar que un webhook conserva un solo movimiento por pedido | 104 | Pendiente | Reemplazar | Software. Entra N14 (tableros para informática). |
| 555 | vie 18/12 | 17:00 | Qué pierde una pyme si exporta su wiki sólo en PDF | 104 | Pendiente | Reemplazar | Software genérico. Entra N2 (centrales de incendio en red). |
| 556 | sáb 19/12 | 12:00 | Probá un mapa de entregas sin entregar domicilios de clientes a un servicio externo | 104 | Pendiente | Reemplazar | Sin obra relacionada. Entra N18 (enlace a un camping, temporada de verano). |
| 557 | dom 20/12 | 12:00 | Cómo detectar un desvío de hora antes de que arruine un registro de producción | 105 → 102 | Pendiente | Reorientar | Llevarla a la hora del grabador de CCTV y de los eventos de seguridad. Obra: [UM-3093](https://www.ultimamilla.com.ar/antecedentes/3093/gestion-y-monitoreo-de-seguridad-electronica-aeropuertos-argentina-2000-febrero-2025). |
| 558 | lun 21/12 | 17:00 | Cuándo una central telefónica necesita retener una línea de respaldo | 103 | Pendiente | Reorientar | Mismo tema, con cierre sobre soporte de una central municipal. Obra: [UM-3188](https://www.ultimamilla.com.ar/antecedentes/3188/soporte-de-infraestructura-it-de-alta-disponibilidad-municipalidad-guaymallen-marzo-2023). |
| 559 | mar 22/12 | 12:00 | Cómo ensayar una importación de turnos sin ensuciar el calendario real | 104 | Pendiente | Reemplazar | Software. Entra N9 (datos y telefonía en edificio de salud). |
| 560 | mié 23/12 | 12:00 | Qué probar al conectar un equipo antiguo que sólo habla Modbus RTU | 104 | Pendiente | Reemplazar | Sin obra publicada que lo respalde. Entra N11 (control de acceso en campo de vuelo). |
| 561 | jue 24/12 | 17:00 | Qué pregunta resolver antes de compartir archivos grandes con un proveedor | 106 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 562 | vie 25/12 | 12:00 | Qué medir antes de cambiar los tickets de impresoras entre sucursales | 105 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 563 | sáb 26/12 | 17:00 | Cuándo cuesta menos archivar datos viejos que mantenerlos en el sistema operativo | 106 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 564 | dom 27/12 | 12:00 | Qué comprobar antes de que dos sistemas intercambien órdenes en CSV | 104 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 565 | lun 28/12 | 12:00 | Cómo evitar que un tablero industrial confunda silencio con producción en cero | 104 | Pendiente | Reemplazar | Sin obra relacionada. Entra N3 (detección en hospital). |
| 566 | mar 29/12 | 17:00 | Qué pedir al comprar un control de acceso que pueda cambiar de software | 102 | Pendiente | Reorientar | Ya es del rubro. Sumar un cierre con obra real: [UM-3275](https://www.ultimamilla.com.ar/antecedentes/3275/control-de-acceso-para-edifico-natania-mendoza) (la ficha no detalla equipos: alcance a confirmar con Martín). |
| 567 | mié 30/12 | 12:00 | Cómo revisar que una cámara IP se pueda incorporar a otro grabador | 102 | Pendiente | Reorientar | Ya es del rubro. Obra con cámaras IP registradas: [UM-3078](https://www.ultimamilla.com.ar/antecedentes/3078/camaras-de-cctv-ip-para-fundacion-coprosamen). |
| 568 | jue 31/12 | 17:00 | Qué documentar al recibir un plano para reutilizarlo | 106 → 101 | Pendiente | Reorientar | Llevarla a «qué planos, rótulos y mediciones pedir al recibir una obra de cableado». Obra: [UM-3102](https://www.ultimamilla.com.ar/antecedentes/3102/corrientes-debiles-y-electricas-para-el-hospital-de-tupungato-general-las-heras). |
| 569 | vie 1/1 | 12:00 | Cómo ensayar la portabilidad de un formulario web con datos reales protegidos | 104 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 570 | sáb 2/1 | 12:00 | Qué puede medir iperf3 cuando una videollamada anda mal | 101 · 103 | Pendiente | Reorientar | Medir un enlace punto a punto entre dos sedes antes de culpar a la videollamada. Obra: [UM-3624](https://www.ultimamilla.com.ar/antecedentes/3624/enlace-punto-a-punto-entre-nucete-y-chalet). |
| 571 | dom 3/1 | 17:00 | Cómo calcular lo que cuesta conservar un video por más días | 102 | Pendiente | Reorientar | Ya es del rubro. Cerrar con el reemplazo de un grabador en una finca: [UM-3365](https://www.ultimamilla.com.ar/antecedentes/3365/aeropuertos-telecomunicaciones-remplazo-de-dvr-finca-lecumberri-srl). |
| 572 | lun 4/1 | 12:00 | Cómo controlar qué servicio puede leer una carpeta compartida en Linux | 105 | Pendiente | Reemplazar | Software genérico. Entra N7 (cableado LSZH en hospital). |
| 573 | mar 5/1 | 17:00 | Qué cambia para soporte cuando una aplicación firma sus paquetes | 105 | Pendiente | Reemplazar | Software genérico. Entra N17 (telefonía IP en hospital). |
| 574 | mié 6/1 | 12:00 | Cómo medir si un código QR sigue funcionando con el cartel impreso | 104 | Pendiente | Reemplazar | Sin obra relacionada. Entra N4 (mantenimiento de incendios en varias provincias). |
| 575 | jue 7/1 | 12:00 | Qué errores aparecen al conciliar pedidos si los importes llegan como números flotantes | 104 | Pendiente | Reemplazar | Software. Entra N12 (encuadre de cámara en puesto de cobro). |
| 576 | vie 8/1 | 17:00 | Cuándo un equipo de campo necesita mapas que funcionen sin señal | 104 | Pendiente | Reemplazar | Sin obra relacionada. Entra N15 (datos y tableros en hospital). |
| 577 | sáb 9/1 | 12:00 | Cómo comprobar que la compresión de imágenes conserva lo que necesita una inspección | 104 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 578 | dom 10/1 | 12:00 | Qué prueba hacer antes de sacar una aplicación detrás de un proxy a Internet | 101 · 105 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 579 | lun 11/1 | 17:00 | Qué queda por pagar cuando un proyecto se muda a una extensión de navegador propia | 104 | Pendiente | Reemplazar | Lejana al comprador de infraestructura. Entra N5 (traslado de central en bodega). |
| 580 | mar 12/1 | 12:00 | Cómo medir cuántos adjuntos procesa una cola antes de sumar servidores | 104 | Pendiente | Reemplazar | Software. Entra N13 (recableado de cámaras en planta). |
| 581 | mié 13/1 | 17:00 | Qué prometer y qué medir al contratar monitoreo de un sitio | 105 | Pendiente | Reemplazar | Monitoreo de sitios web. Entra N8 (tendido aéreo en predio industrial). |
| 582 | jue 14/1 | 12:00 | Por qué una batería nueva no alcanza para estimar la autonomía de un rack | 108 | Pendiente | Reorientar | Ya es del rubro. Cerrar con una UPS para data center y puestos: [UM-3479](https://www.ultimamilla.com.ar/antecedentes/3479/desarrollo-de-software-y-digitalizacion-de-procesos-triunfo-cooperativa-de-seguros-limitada-3) (potencia y autonomía a confirmar con Martín). |
| 583 | vie 15/1 | 12:00 | Cómo crear un archivo de consulta municipal abierto sin exponer datos personales | 106 | Pendiente | Reemplazar | Lejana a las obras. Entra N16 (ampliación de detección en aeropuerto). |
| 584 | sáb 16/1 | 17:00 | Qué revisar antes de depender de una app móvil que un tercero publica por vos | 104 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |
| 585 | dom 17/1 | 12:00 | Cómo conservar fichas técnicas consultables cuando una web cambia de plataforma | 104 | Pendiente | Mantener (por tope) | No cumple el criterio. Queda por el tope de 18 nuevas; candidata a segunda tanda o a liberar el turno. |

Totales: 17 mantener (5 publicadas y 12 pendientes) · 9 reorientar · 18 reemplazar = 44.

De las 12 pendientes que se mantienen, sólo tres tienen motivo propio:

- 547 y 549: no hay margen para cambiarlas.
- 550: criterio de redes para varias sedes.

Las otras nueve no cumplen el criterio del encargo. Quedan porque el plan limita las notas nuevas a 18 y cada nota nueva ocupa un turno reemplazado. Si Martín prefiere menos frecuencia, esos nueve turnos se pueden liberar (la nota vuelve a borrador sin fecha) o cubrir con una segunda tanda de notas de obra. Para algunas hay fichas de software o soporte que podrían servir, a evaluar: UM-3529 (integración de Mercado Pago en notas de pedido), UM-3457 (sistema de ventas de La Casa del Aroma) y UM-3249 (soporte IT y servidores de José Nucete e Hijos).

Notas sobre las reorientadas:

- La 548 tiene dos días de margen. Alcanza con un párrafo final y el enlace. La ficha UM-3213 registra «Servicio de infraestructura WIFI para evento Empretón 2022» (nov 2022) y «Servicio de conectividad para Evento Empretón» (sep 2023). Puntos de acceso, sin cantidades: no inventar usuarios ni metros.
- 557: la ficha UM-3093 registra 6 servicios de «Gestión y Monitoreo de Seguridad Electrónica» en el Aeropuerto de Mendoza, entre jun 2019 y ene 2025. La nota no puede afirmar que hubo un desvío de hora en esa obra. Sirve como ejemplo de sistema que se vigila en el tiempo.
- 558: UM-3188 registra el alquiler y mantenimiento de central telefónica y call center desde jun 2016, comodatos en 2020 y 2022, y soporte técnico del sistema telefónico municipal hasta may 2025. Si la ficha no dice que hubo línea de respaldo, la nota no lo afirma.
- 567: UM-3078 registra «Cámaras de CCTV IP», sin marca ni grabador. Se cita como caso de cámaras IP; la compatibilidad ONVIF de esos equipos queda a confirmar con Martín.
- 568: UM-3102 registra 45 puestos simples y 25 dobles Cat. 6 LSZH, un rack de piso de 40U con 1000 mm de profundidad y 4 racks murales de 15U con 500 mm (Hospital General Las Heras, Tupungato).
- 570: UM-3624 registra un enlace de radio entre Nucete y el chalet. El esquema de antenas de la ficha es ilustrativo. Distancia, equipos y capacidad: a confirmar con Martín.
- 571: UM-3365 registra 2 cámaras analógicas (mar 2019), el reemplazo del grabador DVR (jun 2020) y 2 cámaras analógicas más (oct 2020). Días de retención a confirmar con Martín.
- 582: UM-3479 registra la provisión de una UPS «para el data center y puestos de datos» (Triunfo Cooperativa de Seguros, sector Comercio y retail). No hay potencia ni autonomía en la ficha.

Sugerencia para las publicadas (542 a 546) y las 12 que se mantienen: no tocarlas ahora. Si Martín quiere, más adelante se les agrega un enlace al servicio correspondiente (104 o 105). No tienen obra que corresponda.

---

## 2. Plan de notas nuevas (18)

Reglas comunes a las 18:

- Cada nota enlaza **una** obra de `geo/cases.json` (URL exacta abajo) y **un** servicio. Se cita la obra por su código UM-XXXX y por lo que dice la ficha publicada, nada más.
- Los códigos de las intervenciones internas (por ejemplo UM-3582 dentro de UM-3090) se pueden nombrar como texto, sin enlace: no están en la lista de 153 casos publicados.
- Las normas se nombran como **criterio general** para el comprador: qué pedir, qué prueba hacer, qué documento exigir. Ninguna ficha dice que la obra se haya certificado o probado según NFPA 72, TIA-568 o IRAM, así que la nota no lo afirma. Ediciones, cláusulas, valores límite y números de norma IRAM: **a verificar** antes de publicar.
- Las ilustraciones genéricas de las fichas («Zona 01», «Cómo se lee una credencial», «luz verde») no son datos de la obra. No se citan como hechos.
- Si falta un dato (marca, metros, cantidad, fecha de entrega), se escribe «a confirmar con Martín» en el borrador y se resuelve antes de programar.

### Detección de incendios (6)

**N1 · lun 14/12 · Qué registros pedir en el mantenimiento de detección de incendios de un hotel con casino**
- Sector: Hotelería y turismo. Servicio: [/servicios/107](/servicios/107) (secundario 105).
- Pregunta del comprador: ¿cómo sé si el mantenimiento que pago deja el sistema probado y documentado?
- Obra: [UM-3090 · Mantenimiento de detección de incendios en el casino y hotel](https://www.ultimamilla.com.ar/antecedentes/3090/mantenimiento-critico-de-sistemas-de-deteccion-cela-sa-febrero-2025). Cela S.A., 20 intervenciones entre ene 2019 y may 2025.
- Contenido técnico:
  1. Lo que muestra la ficha: mantenimientos críticos periódicos, reparación de amplificadores (abr 2019), mantenimiento de la sala de extinción (jun 2019), actualización de equipamiento SDI (mar 2021), soporte técnico trimestral (nov 2024) y placa de lazo maestra LCM320 (feb 2025; si fue reemplazo o provisión queda a confirmar con Martín).
  2. NFPA 72, capítulo de inspección, prueba y mantenimiento: frecuencias por tipo de dispositivo y registro de cada prueba. La edición adoptada y lo que exige la autoridad local quedan a verificar.
  3. Qué tiene que traer el informe: dirección de cada dispositivo en el lazo, resultado, acción tomada y pendientes. Un «sistema OK» sin detalle no alcanza.
  4. Desactivaciones temporales. La ficha registra en may 2025 una «asistencia técnica para desactivar sensores de humo». Pedí procedimiento escrito, vigilancia alternativa mientras dura y registro de la rehabilitación. El motivo de esa desactivación queda a confirmar con Martín.
  5. Cuando se interviene una placa de lazo, probá cada dispositivo del lazo que depende de ella.
- Cierre: ¿Cuántos dispositivos tiene hoy tu sistema y cuándo fue la última prueba documentada de cada uno?

**N2 · vie 18/12 · Varias centrales de incendio en red: qué probar para que el aviso llegue a otro edificio**
- Sector: Aeropuertos. Servicio: [/servicios/107](/servicios/107).
- Pregunta del comprador: tengo sectores separados, cada uno con su central. ¿Cómo me aseguro de que una alarma se vea donde hay personal?
- Obra: [UM-3126 · Detección de incendios en el balizamiento del aeropuerto](https://www.ultimamilla.com.ar/antecedentes/3126/servicios-de-deteccion-incendio-sets-de-balizamiento). Aeropuertos Argentina 2000, El Plumerillo: balizamiento principal, norte, sur y Mantenimiento Central.
- Contenido técnico:
  1. Lo registrado: 3 centrales Notifier NFS-320-SP, 3 placas de red NC-NCM-SF y 3 detectores FSP-951 con base B501. El total de dispositivos por sector no figura en la ficha: a confirmar con Martín.
  2. Prueba de extremo a extremo: activar un dispositivo en cada sector y verificar que el evento llegue, con el texto correcto, a cada central de la red.
  3. Supervisión de la red entre centrales: interrumpir el enlace a propósito y verificar el aviso de falla. NFPA 72 trata la supervisión de las vías de señalización; la clase exigida queda a verificar según el proyecto.
  4. Textos de identificación por punto: que el operador sepa a qué sector ir sin consultar un plano.
  5. Entregables: copia de la programación de cada central, versión de firmware y matriz causa-efecto.
- Cierre: ¿Cuántos edificios o sectores tenés con centrales separadas y desde dónde los vigila tu personal?

**N3 · lun 28/12 · Mantener la detección de incendios en un hospital que no puede cerrar**
- Sector: Salud. Servicio: [/servicios/107](/servicios/107).
- Pregunta del comprador: ¿cómo se prueban y reemplazan detectores sin generar falsas evacuaciones en un edificio que opera las 24 horas?
- Obra: [UM-3101 · Detección de incendios del Hospital Perrupato](https://www.ultimamilla.com.ar/antecedentes/3101/mantenimiento-critico-de-sistemas-de-deteccion-hospital-a-italo-perrupato-diciembre-2024). 11 intervenciones entre ene 2018 y feb 2025.
- Contenido técnico:
  1. Lo registrado: instalación de detectores de humo (ene 2018), reemplazo de 4 detectores (ago 2019), soporte de la central Notifier (feb 2020), reemplazo de pulsador y baterías (mar 2022), reparación de la central (jul 2024), mantenimientos críticos (nov 2024 y ene 2025) y reemplazo de 3 detectores fotoeléctricos Notifier FSP-851R (feb 2025).
  2. Pruebas por zona coordinadas con la guardia: aviso previo, zona en prueba, rehabilitación y registro de la hora de cada paso.
  3. Reemplazo de detectores: modelo compatible con la central, misma dirección en el lazo y prueba funcional con el agente de prueba que indique el fabricante.
  4. Baterías de la central: fecha de instalación rotulada y cálculo de autonomía. NFPA 72 fija requisitos para la fuente secundaria; los valores quedan a verificar.
  5. Pulsadores manuales: prueba individual y registro.
- Cierre: ¿Qué sectores de tu edificio no se pueden desalojar para una prueba y quién tiene que estar avisado?

**N4 · mié 6/1 · Un mismo criterio de mantenimiento de incendios para sedes en varias provincias**
- Sector: Aeropuertos. Servicio: [/servicios/107](/servicios/107) (secundario 105).
- Pregunta del comprador: tengo sedes lejos entre sí. ¿Cómo comparo el estado de cada sistema y evito que cada técnico trabaje a su manera?
- Obra: [UM-3097 · Mantenimiento de detección de incendios en aeropuertos de AA2000](https://www.ultimamilla.com.ar/antecedentes/3097/mantenimiento-critico-de-sistemas-de-deteccion-aeropuertos-argentina-2000-enero-2025). 12 intervenciones entre nov 2016 y nov 2024.
- Contenido técnico:
  1. Lo registrado: control de humo en la estación Francisco Gabrielli (feb 2017), amplificadores para central Notifier y reemplazo de detectores y módulos con actualización de firmware (dic 2020), SDI del balizamiento del Aeropuerto de Tucumán (may 2022), búsqueda y reparación de una pérdida en la red de incendio de Tucumán (jul 2022) y mantenimiento SDI en Mendoza, Tucumán, Jujuy y La Pampa (nov 2024).
  2. Un inventario por sede: modelo de central, versión de firmware y cantidad de dispositivos por lazo.
  3. Un mismo formulario de prueba para todas las sedes, alineado con las tablas de NFPA 72 que adopte el contrato (a verificar).
  4. Actualización de firmware: respaldo de la programación antes, prueba funcional después y registro de la versión.
  5. Repuestos críticos (amplificadores, módulos) definidos por sede. Tiempos de traslado y de respuesta: a confirmar con Martín.
- Cierre: ¿En cuántas sedes tenés centrales y cuántas marcas o versiones conviven?

**N5 · lun 11/1 · Trasladar una central de incendio en una bodega sin dejar zonas sin vigilancia**
- Sector: Bodegas. Servicio: [/servicios/107](/servicios/107).
- Pregunta del comprador: vamos a reformar la sala donde está la central. ¿Qué hay que prever para moverla?
- Obra: [UM-3262 · Detección de incendios en Bodega Caro](https://www.ultimamilla.com.ar/antecedentes/3262/soporte-de-infraestructura-it-de-alta-disponibilidad-bodega-caro-febrero-2022). 8 intervenciones entre may 2019 y mar 2022.
- Contenido técnico:
  1. Lo registrado: reparación de la central (may 2019), instalación de térmica para el SDI (jun 2019), modificación de canalización (ago 2019), canalización y cableado para el traslado de la central (oct 2019) y mantenimiento anual (mar 2022).
  2. Circuito eléctrico propio y rotulado para la central. Las exigencias de la reglamentación AEA quedan a verificar.
  3. Plan de corte: cuánto tiempo queda el sistema fuera de servicio, quién vigila mientras tanto y a quién se avisa (aseguradora y responsables de seguridad: a confirmar con el cliente).
  4. Canalización separada de los circuitos de potencia en el nuevo recorrido.
  5. Después del traslado: prueba de cada lazo, de cada salida y actualización de planos y del plan de emergencia con la nueva ubicación.
- Cierre: ¿Vas a mover o ampliar alguna sala donde hoy está la central o por donde pasan los lazos?

**N16 · vie 15/1 · Ampliar la detección de incendios en un aeropuerto en operación**
- Sector: Aeropuertos. Servicio: [/servicios/107](/servicios/107) (secundario 102).
- Pregunta del comprador: sumo sectores a un sistema que ya funciona. ¿Qué hay que volver a probar?
- Obra: [UM-3111 · Detección de incendios y accesos en el Aeropuerto de San Juan](https://www.ultimamilla.com.ar/antecedentes/3111/aeropuerto-de-san-juan-sdi-control-de-acceso-sala-de-bomb). Procon S.R.L., 6 intervenciones entre dic 2021 y nov 2023.
- Contenido técnico:
  1. Lo registrado: SDI del Aeropuerto de San Juan (dic 2021), adicionales (mar y abr 2023, con detección en la manga móvil), arreglo de la barrera de humo (may 2023), control de acceso y sala de bombas (oct 2023) y sistema de detección (nov 2023).
  2. Cada adicional cambia la programación. Pedí la matriz causa-efecto actualizada y los planos conforme a obra.
  3. NFPA 72 trata la prueba de reaceptación después de modificar un sistema. El alcance exacto queda a verificar en la edición adoptada.
  4. Barreras de humo: probar su accionamiento desde la central y su retorno a reposo.
  5. Estructuras móviles como una manga: el tipo de cable y su sujeción quedan a confirmar con Martín. No se afirma ningún detalle que la ficha no traiga.
- Cierre: ¿Qué sectores vas a sumar este año y cuánta capacidad libre le queda a tu central?

### Redes y fibra (4)

**N6 · mar 15/12 · Cobre a los puestos y fibra entre racks en una sucursal mayorista**
- Sector: Comercio y retail. Servicio: [/servicios/101](/servicios/101).
- Pregunta del comprador: voy a abrir o renovar una sucursal. ¿Qué red necesito y qué me tienen que entregar?
- Obra: [UM-3099 · Red de datos y fibra óptica para sucursales de Yaguar](https://www.ultimamilla.com.ar/antecedentes/3099/implementacion-de-redes-de-datos-y-fibra-optica-headcomm-sa-2). Cliente: Headcomm S.A. El sitio es el Mayorista Yaguar, sucursales Mendoza y San Juan. Hubo 2 intervenciones (oct 2024 y mar 2025).
- Contenido técnico:
  1. Lo registrado: 16 puestos Cat. 6 (6 estándar y 10 para puntos de acceso Wi-Fi), fibra monomodo de 12 hilos entre racks, rack mural de 12U con canal de tensión de 5 tomas, cañería secundaria, ODF y fusionado.
  2. Identificación por TIA-606: puestos de datos y puestos de AP con rótulos distintos en la toma y en el panel.
  3. Certificación de cada enlace de cobre con certificador y entrega del informe por enlace (criterio TIA-568). Para fibra: pérdida medida por enlace contra un presupuesto calculado. Método y valores a verificar.
  4. Con 12 hilos, documentar cuáles están en uso y cuáles quedan de reserva.
  5. ODF: bandeja con reserva de fibra y fusiones protegidas.
- Cierre: ¿Cuántos puestos y puntos de Wi-Fi necesita cada sucursal y a qué distancia quedan los racks?

**N7 · lun 4/1 · Cableado Cat. 6 LSZH en un hospital: qué revisar al recibirlo**
- Sector: Salud. Servicio: [/servicios/101](/servicios/101).
- Pregunta del comprador: me ofrecen cable LSZH. ¿Por qué y cómo verifico lo que se instaló?
- Obra: [UM-3103 · Cableado estructurado en el Hospital de Uspallata](https://www.ultimamilla.com.ar/antecedentes/3103/corrientes-debiles-y-electricas-para-el-hospital-uspallata). FUESMEN.
- Contenido técnico:
  1. Lo registrado: 33 puestos simples de datos Cat. 6 LSZH, rack mural de 15U con 500 mm de profundidad, canalización hasta cada puesto.
  2. Por qué LSZH donde hay personas que no pueden salir rápido: menos humo y sin halógenos en caso de fuego. Las normas IEC de ensayo (propagación, humo, gases) quedan a verificar.
  3. Verificar la marcación impresa en la cubierta del cable instalado contra la especificación.
  4. Informe de certificación por enlace y rotulado puesto-panel (TIA-568 y TIA-606).
  5. Profundidad útil del rack (500 mm) frente a los equipos activos que se van a montar después.
- Cierre: ¿Qué salas necesitan tomas nuevas y qué equipos van a quedar en el rack?

**N8 · mié 13/1 · Tendido aéreo por postes dentro de un predio industrial**
- Sector: Industria. Servicio: [/servicios/101](/servicios/101).
- Pregunta del comprador: tengo edificios separados en el mismo predio. ¿Qué hay que decidir antes de tender cable por postes?
- Obra: [UM-3460 · Implementación de Redes de Datos y Fibra Óptica](https://www.ultimamilla.com.ar/antecedentes/3460/implementacion-de-redes-de-datos-y-fibra-optica-la-agricola-sa). La Agrícola S.A.
- Contenido técnico:
  1. Lo registrado: la descripción menciona cableado exterior por postes, 3 tendidos nuevos, uno «a recuperar si es posible», un switch Ubiquiti de 150 W («16b» en el registro) y una bandeja fija. Los componentes listan 3 × cableado estructurado, 1 × canalización, switch y fibra óptica. El texto se lee como alcance previsto. Si los tendidos aéreos fueron de fibra o de cobre, cuántas bocas tiene el switch, qué se ejecutó y cuántos metros: a confirmar con Martín antes de redactar.
  2. Herrajes de retención y suspensión: el amarre transmite al poste la tracción del tramo aéreo. La ficha lo muestra como detalle ilustrativo.
  3. Altura y flecha sobre zonas de circulación de vehículos. Los requisitos aplicables quedan a verificar.
  4. Reserva de fibra en caja o poste para futuras reparaciones.
  5. Presupuesto PoE del switch (150 W) frente al consumo de lo que alimenta. Medición entregada por escrito de cada tendido: pérdida si es fibra, certificación si es cobre.
- Cierre: ¿Qué edificios del predio querés unir y ya hay postes o trazas que se puedan usar?

**N9 · mar 22/12 · Datos y telefonía en un edificio nuevo: cuántos puestos de cada uno**
- Sector: Salud. Servicio: [/servicios/101](/servicios/101) (secundario 103).
- Pregunta del comprador: ¿cómo dimensiono los puestos de un edificio que todavía no se ocupa?
- Obra: [UM-3144 · Cableado estructurado para la Casa de la Salud de la Mujer](https://www.ultimamilla.com.ar/antecedentes/3144/corrientes-debiles-y-electricas-para-casa-de-la-salud-de-la-mujer). Ministerio de Desarrollo Social, Salud y Deportes de Mendoza.
- Contenido técnico:
  1. Lo registrado: 43 puestos de datos y 18 de telefonía, todos Cat. 6 LSZH, 4 racks murales de 9U y 4 fibras monomodo tendidas.
  2. Telefonía con el mismo cable que datos: permite pasar a telefonía IP o reasignar un puesto sin recablear.
  3. Identificación distinta para datos y telefonía, en toma y panel (TIA-606).
  4. Fibra entre racks y bocas libres de reserva en cada rack de 9U.
  5. Si habrá teléfonos IP: presupuesto PoE y alimentación de respaldo de los switches.
- Cierre: ¿Cuántas personas va a tener cada área y cuántas usan teléfono de escritorio?

### Seguridad electrónica, CCTV y accesos (4)

**N10 · mié 16/12 · Portería y CCTV en un complejo de departamentos: qué resolver antes de entregar**
- Sector: Constructoras. Servicio: [/servicios/102](/servicios/102) (secundario 103).
- Pregunta del comprador (desarrollista o consorcio): ¿qué tengo que exigir para que portería y cámaras funcionen el día que entra el primer propietario?
- Obra: [UM-3588 · Portería IP y CCTV para el complejo DTP Marqués](https://www.ultimamilla.com.ar/antecedentes/3588/complejo-dtp-marques-ce). Kristich Desarrollos.
- Contenido técnico:
  1. Lo registrado: 1 frente de portero IP, 31 estaciones interiores, 13 cámaras **analógicas** grabadas en un DVR de 16 canales, 4 switches PoE, rack mural con canal de tensión y UPS.
  2. Capacidad libre: el DVR tiene 16 canales y hay 13 cámaras; quedan 3 para ampliar.
  3. Presupuesto PoE de los switches frente al consumo de frente y estaciones.
  4. Qué queda en la UPS durante un corte (portería, switches, DVR) y cuánto dura. La autonomía real queda a confirmar con Martín.
  5. Entrega: prueba de llamada y apertura desde cada una de las 31 estaciones, usuarios y claves a nombre del consorcio, retención configurada y plano de cámaras.
- Cierre: ¿Cuántas unidades y accesos tiene el edificio y quién va a administrar las grabaciones?

**N11 · mié 23/12 · Control de acceso para un pañol de obra: qué probar antes de recibirlo**
- Sector: Aeropuertos. Servicio: [/servicios/102](/servicios/102).
- Pregunta del comprador: ¿cómo controlo quién entra al lugar donde guardo herramientas y materiales de una obra?
- Obra: [UM-3104 · Control de acceso para pañol y taller en el campo de vuelo](https://www.ultimamilla.com.ar/antecedentes/3104/control-de-acceso-para-panol-y-taller-de-trabajo-en-campo-de-vuelo-para-aeropuertos-argentina-2000). Aeropuertos Argentina 2000.
- Contenido técnico:
  1. Lo registrado: instalación, montaje, testeo, pruebas y control del acceso perimetral a los activos de obra, en el pañol y taller del campo de vuelo. Marca, cantidad de puertas y tipo de credencial: a confirmar con Martín.
  2. Matriz de prueba: credencial válida, revocada y fuera de horario. Resultado esperado y resultado obtenido de cada una.
  3. Comportamiento ante corte de energía (puerta que queda trabada o liberada), definido junto con el plan de evacuación.
  4. Eventos con hora correcta y exportables.
  5. Baja de todas las credenciales al terminar la obra, con registro.
- Cierre: ¿Qué puertas o perímetros necesitás controlar y quién va a dar de alta las credenciales?

**N12 · jue 7/1 · Encuadre de una cámara sobre un puesto de cobro**
- Sector: Aeropuertos, con aplicación directa a las cajas de comercio y retail. Servicio: [/servicios/102](/servicios/102).
- Pregunta del comprador: ¿qué tiene que mostrar la cámara de una caja para que la grabación sirva?
- Obra: [UM-3140 · CCTV para los mostradores de cobro del parking del aeropuerto](https://www.ultimamilla.com.ar/antecedentes/3140/desarrollo-de-software-y-digitalizacion-de-procesos-aeropuertos-argentina-2000-2). Aeropuertos Argentina 2000, Mendoza.
- Contenido técnico:
  1. Lo registrado: provisión, montaje y puesta en marcha del CCTV de los mostradores de cobro del estacionamiento. La ficha ilustra dos encuadres posibles, uno cerrado sobre la superficie de cobro y otro que suma el espacio frente al mostrador. Es una ilustración: el encuadre instalado, la cantidad y el modelo de cámaras quedan a confirmar con Martín.
  2. Definir el objetivo antes de elegir la cámara: ver la operación, identificar a la persona o ambas. La norma IEC 62676-4 relaciona el objetivo con la densidad de píxeles; los valores quedan a verificar.
  3. Contraluz en ventanillas: probar con la escena real y en distintos horarios.
  4. Entregar una captura de cada encuadre aprobada por el cliente.
  5. La hora del grabador tiene que coincidir con la del sistema de cobro para cruzar una operación con su video.
- Cierre: ¿Qué necesitás ver en tus cajas: la operación, la persona o las dos cosas?

**N13 · mar 12/1 · Cuándo conviene recablear cámaras en lugar de reemplazarlas**
- Sector: Industria. Servicio: [/servicios/102](/servicios/102).
- Pregunta del comprador: tengo cámaras que fallan de a ratos. ¿Cambio cámaras o reviso el cableado?
- Obra: [UM-3117 · CCTV en la planta de José Nucete e Hijos](https://www.ultimamilla.com.ar/antecedentes/3117/implementacion-de-redes-de-datos-y-fibra-optica-jose-nucete-e-hijos-sa-2). 8 intervenciones entre ago 2020 y jun 2024.
- Contenido técnico:
  1. Lo registrado: reemplazo del cableado de dos cámaras (ago 2020), cableado para una cámara (feb 2022), reemplazo de 2 cámaras (feb 2023), reemplazo de fuente, conector y balun (feb 2023) y recableado de ocho cámaras (may 2024).
  2. Diagnóstico por tramo: fuente, conector, balun, cable y cámara, en ese orden y con mediciones.
  3. Tensión medida en la cámara además de en la fuente.
  4. Cable de exterior apto para sol y humedad. Rótulo y recorrido documentados por cámara.
  5. Si se recablea, evaluar si el nuevo tendido debe servir también para una futura migración a IP. Es una decisión de diseño a confirmar con el cliente.
- Cierre: ¿Cuántas cámaras tenés con fallas intermitentes y desde cuándo?

### Energía para IT (2, más la 582 reorientada)

**N14 · jue 17/12 · Tableros para los circuitos de informática: por qué repetir el mismo diseño**
- Sector: Gobierno. Servicio: [/servicios/108](/servicios/108).
- Pregunta del comprador: ¿cómo separo la energía de los equipos de informática del resto del edificio?
- Obra: [UM-3119 · Tableros eléctricos para circuitos de informática](https://www.ultimamilla.com.ar/antecedentes/3119/diseno-y-desarrollo-de-tableros-electricos-para-circuitos-de-informatica). Poder Judicial de Mendoza, Edificio II, San Martín.
- Contenido técnico:
  1. Lo registrado: 8 tableros iguales, con gabinete principal IP65 de 120 bocas y gabinetes secundarios de 10 bocas para funciones auxiliares.
  2. Tableros iguales: mismos repuestos, misma lectura para el personal de mantenimiento.
  3. Circuitos de informática separados de iluminación y fuerza motriz. Selectividad entre protecciones y tipo de diferencial según las cargas electrónicas, a verificar con la reglamentación AEA.
  4. Esquema unifilar y rótulo de cada circuito dentro del tablero.
  5. Medición de puesta a tierra entregada por escrito y bocas de reserva para crecer.
- Cierre: ¿Cuántos puestos y equipos de red alimenta hoy cada tablero?

**N15 · vie 8/1 · Cableado de datos y tableros eléctricos en la misma obra hospitalaria**
- Sector: Salud. Servicio: [/servicios/108](/servicios/108) (secundario 101).
- Pregunta del comprador: ¿conviene contratar datos y energía juntos?
- Obra: [UM-3085 · Redes de datos y tableros para el Hospital Perrupato](https://www.ultimamilla.com.ar/antecedentes/3085/cableado-estructurado-redes-de-datos-tableros-electricos-para-hospital-perrupato-escuela-de-medicina). FUESMEN.
- Contenido técnico:
  1. Lo registrado: 56 puestos simples y 29 dobles Cat. 6 LSZH, racks murales de 15U y tableros eléctricos para el hospital.
  2. Canalizaciones separadas para datos y energía. TIA-569 trata recorridos y separaciones; las distancias quedan a verificar.
  3. Cada rack con un circuito propio desde el tablero.
  4. Tomas eléctricas de cada puesto coordinadas con las de datos en el mismo plano.
  5. Entrega conjunta: plano con puestos y circuitos, informe de certificación de datos y mediciones eléctricas.
- Cierre: ¿Qué sectores necesitan puestos nuevos y qué tableros los alimentan hoy?

### Telecomunicaciones (2, más la 558 y la 570 reorientadas)

**N17 · mar 5/1 · Telefonía IP en un hospital: trama SIP, licencias y soporte**
- Sector: Salud. Servicio: [/servicios/103](/servicios/103).
- Pregunta del comprador: ¿qué tiene que quedar previsto para que la central IP no se corte por una licencia o un cambio de proveedor?
- Obra: [UM-3282 · Telefonía IP del Hospital Schestakow](https://www.ultimamilla.com.ar/antecedentes/3282/puesta-en-marcha-trama-sip-central-telefonica). 6 intervenciones entre oct 2021 y dic 2023.
- Contenido técnico:
  1. Lo registrado: teléfonos IP (oct 2021), puesta en marcha de la trama SIP de la central (oct 2021), licencias de la central (dic 2021 y dic 2023), provisión de 10 teléfonos IP (jul 2022) y soporte técnico de la central Denwa PRO (sep 2023).
  2. Vencimientos de licencia en un calendario compartido con el cliente.
  3. Prueba de la troncal SIP: llamadas entrantes, salientes y numeración.
  4. Red de voz: VLAN y prioridad de tráfico, y teléfonos críticos con PoE desde switches respaldados por UPS.
  5. Plan de numeración interna documentado y entregado.
- Cierre: ¿Cuántos internos tiene tu central y cuándo vence su licencia?

**N18 · sáb 19/12 · Llevar conectividad a un camping municipal con un enlace inalámbrico**
- Sector: Gobierno (turismo municipal; temporada de verano). Servicio: [/servicios/103](/servicios/103).
- Pregunta del comprador: ¿cómo llevo Internet a un predio alejado sin tender cable?
- Obra: [UM-3268 · Enlaces inalámbricos para la Municipalidad de Tupungato](https://www.ultimamilla.com.ar/antecedentes/3268/instalacion-de-enlace-para-camping-municipal). 2 intervenciones en 2021.
- Contenido técnico:
  1. Lo registrado: provisión de torre y equipamiento (may 2021) e instalación de un enlace para el camping municipal (nov 2021), con enlace de radio y punto de acceso. Distancia y equipos: a confirmar con Martín.
  2. Línea de vista y zona de Fresnel despejada, comprobadas en el relevamiento.
  3. Banda de frecuencia y su encuadre ante ENACOM, a verificar según la banda elegida.
  4. Torre: anclaje, puesta a tierra y protección contra descargas.
  5. Medición entregada: nivel de señal y capacidad real (por ejemplo con iperf3; enlaza con la 570) y alimentación en el extremo remoto.
- Cierre: ¿Qué distancia hay entre tus dos puntos y se ven entre sí?

### Cobertura de las 18 nuevas y las 9 reorientadas

| Línea | Nuevas | Reorientadas | Obras |
|---|---|---|---|
| Detección de incendios (107) | 6 | 0 | 3090, 3126, 3101, 3097, 3262, 3111 |
| Redes y fibra (101) | 4 | 2 (548, 568) | 3099, 3103, 3460, 3144 · 3213, 3102 |
| Seguridad electrónica (102) | 4 | 4 (557, 566, 567, 571) | 3588, 3104, 3140, 3117 · 3093, 3275, 3078, 3365 |
| Energía para IT (108) | 2 | 1 (582) | 3119, 3085 · 3479 |
| Telecomunicaciones (103) | 2 | 2 (558, 570) | 3282, 3268 · 3188, 3624 |

Taxonomía: `src/data/blogTopicTaxonomy.ts` tiene clusters de sector para aeropuertos, bodegas, gobiernosectorpublico, salud, constructoras, industria, minería, seguridad electrónica y software. **No hay cluster para Hotelería y turismo ni para Comercio y retail.** N1, N6 y la 582 no van a aparecer en un listado sectorial hasta que se agreguen esos dos clusters. La ruta pública de esas páginas de sector queda a confirmar con Martín. Mientras tanto, estas notas no enlazan a /sectores/.

---

## 3. Reglas editoriales para las notas nuevas y reorientadas

**Firma.** Firma por rol técnico. A confirmar con Martín:
- «Equipo de detección de incendios de ULTIMA MILLA» (N1 a N5, N16)
- «Equipo de redes y fibra de ULTIMA MILLA» (N6 a N9, 548, 568)
- «Equipo de seguridad electrónica de ULTIMA MILLA» (N10 a N13, 557, 566, 567, 571)
- «Equipo de energía para IT de ULTIMA MILLA» (N14, N15, 582)
- «Equipo de telecomunicaciones de ULTIMA MILLA» (N17, N18, 558, 570)

Sumar, si Martín lo aprueba, una línea «Revisión técnica: [nombre y cargo]» con una persona real del área.

**Sin personajes ni escenas inventadas.** Los borradores actuales abren con situaciones genéricas inventadas: «Un depósito quiere guardar grabaciones…» (571), «Una organización compra lectores…» (566), «Se cambian las baterías de una UPS…» (582), «El teléfono de un visitante…» (548). Las notas nuevas abren con la pregunta del comprador o con un dato de la obra citada («En el balizamiento de El Plumerillo quedaron 3 centrales en red»). En las reorientadas, la apertura genérica se reemplaza por el dato de la ficha.

**Sin fórmulas repetidas.** Ninguna apertura ni cierre se repite entre notas. Quedan prohibidas «La señal aparece…» y cualquier variante usada en notas anteriores. Los cierres son la pregunta comercial de cada nota, siempre distinta, con enlace a Contacto.

**Sin construcciones «no es X, es Y»** ni sus variantes («no se trata de… sino de…», «más que X, Y»). Cada afirmación se dice en positivo.

**Sin la palabra DEMO** ni mensajes internos, borradores visibles o notas para el equipo dentro del texto publicado.

**Cifras con contexto.**
- Toda cifra lleva unidad y objeto: «16 puestos Cat. 6», «rack mural de 12U», «20 intervenciones entre ene 2019 y may 2025».
- Toda cifra de obra sale de la ficha y se acompaña del código UM-XXXX.
- No usar el campo `date` de `cases.json` como año de obra (UM-3064 figura con 2026-01-05). Las fechas salen de los registros de la ficha.
- Las cifras de norma (frecuencias, distancias, pérdidas) no se publican sin verificar edición y cláusula.
- Números en dígitos cuando son medidas; las cifras sueltas sin unidad se evitan.

**Datos de clientes.**
- Sólo lo que dice la ficha publicada. Cliente y sitio se distinguen: en UM-3099 el cliente es Headcomm S.A. y el sitio, el Mayorista Yaguar.
- Las fichas casi vacías (por ejemplo UM-3171, UM-3383, UM-3463, UM-3396, UM-3299, UM-3193, UM-3286) no se usan como obra principal.
- Si se nombra un establecimiento que figura sólo en el título de una intervención (por ejemplo «Hotel Sheraton» en UM-3090), se confirma antes con Martín.

**Normas.** Se nombran como criterio de compra y de recepción. No se atribuye a una obra una prueba o certificación que la ficha no registra.

**Enlaces.**
- Una obra por nota, con la URL exacta de `cases.json`.
- Un servicio /servicios/10X.
- Contacto al cierre.
- Sin enlaces a intervenciones internas que no estén entre las 153.

**Tipografía.** Texto del cuerpo de 13 px o más en la plantilla del blog, como regla vigente del sitio.

---

## 4. Calendario resultante (44 posiciones)

Leyenda: **Queda** = se mantiene · **Cambia** = se reorienta · **Entra** = nota nueva en el turno de la reemplazada.

| Fecha | Día | Hora | Id original | Acción | Nota que sale | Servicio | Obra enlazada |
|---|---|---|---|---|---|---|---|
| 7/12 | lun | 07:00 | 542 | Queda (publicada) | Qué probar antes de mover una aplicación a IA local | 104 | — |
| 7/12 | lun | 12:00 | 543 | Queda (publicada) | Qué podés recuperar de un proyecto con una copia Git | 104 | — |
| 7/12 | lun | 17:00 | 544 | Queda (publicada) | Qué cuesta realmente mover un tablero de BI | 104 | — |
| 8/12 | mar | 12:00 | 545 | Queda (publicada) | Qué comprobar antes de unir las cuentas de dos aplicaciones con OpenID Connect | 106 | — |
| 9/12 | mié | 12:00 | 546 | Queda (publicada) | Cómo saber si un aviso de Prometheus merece despertar a alguien | 105 | — |
| 10/12 | jue | 17:00 | 547 | Queda | Qué conservar al migrar las carpetas compartidas de una pyme | 104 | — |
| 11/12 | vie | 12:00 | 548 | Cambia | Wi-Fi para visitas: qué probar antes de abrirlo al público | 101 | [UM-3213](https://www.ultimamilla.com.ar/antecedentes/3213/servicio-de-infraestructura-wifi-para-evento-empreton-2022-camara-de-comercio-industria-y-agricultur) |
| 12/12 | sáb | 17:00 | 549 | Queda | Qué cambia si el calendario de turnos usa CalDAV | 104 | — |
| 13/12 | dom | 12:00 | 550 | Queda | Cómo separar el DNS interno del público sin confundir a las sucursales | 101 | — |
| 14/12 | lun | 12:00 | 551 | Entra N1 | Qué registros pedir en el mantenimiento de detección de incendios de un hotel con casino | 107 | [UM-3090](https://www.ultimamilla.com.ar/antecedentes/3090/mantenimiento-critico-de-sistemas-de-deteccion-cela-sa-febrero-2025) |
| 15/12 | mar | 17:00 | 552 | Entra N6 | Cobre a los puestos y fibra entre racks en una sucursal mayorista | 101 | [UM-3099](https://www.ultimamilla.com.ar/antecedentes/3099/implementacion-de-redes-de-datos-y-fibra-optica-headcomm-sa-2) |
| 16/12 | mié | 12:00 | 553 | Entra N10 | Portería y CCTV en un complejo de departamentos: qué resolver antes de entregar | 102 | [UM-3588](https://www.ultimamilla.com.ar/antecedentes/3588/complejo-dtp-marques-ce) |
| 17/12 | jue | 12:00 | 554 | Entra N14 | Tableros para los circuitos de informática: por qué repetir el mismo diseño | 108 | [UM-3119](https://www.ultimamilla.com.ar/antecedentes/3119/diseno-y-desarrollo-de-tableros-electricos-para-circuitos-de-informatica) |
| 18/12 | vie | 17:00 | 555 | Entra N2 | Varias centrales de incendio en red: qué probar para que el aviso llegue a otro edificio | 107 | [UM-3126](https://www.ultimamilla.com.ar/antecedentes/3126/servicios-de-deteccion-incendio-sets-de-balizamiento) |
| 19/12 | sáb | 12:00 | 556 | Entra N18 | Llevar conectividad a un camping municipal con un enlace inalámbrico | 103 | [UM-3268](https://www.ultimamilla.com.ar/antecedentes/3268/instalacion-de-enlace-para-camping-municipal) |
| 20/12 | dom | 12:00 | 557 | Cambia | La hora del grabador: cuándo una grabación sirve para reconstruir un hecho | 102 | [UM-3093](https://www.ultimamilla.com.ar/antecedentes/3093/gestion-y-monitoreo-de-seguridad-electronica-aeropuertos-argentina-2000-febrero-2025) |
| 21/12 | lun | 17:00 | 558 | Cambia | Cuándo una central telefónica necesita retener una línea de respaldo | 103 | [UM-3188](https://www.ultimamilla.com.ar/antecedentes/3188/soporte-de-infraestructura-it-de-alta-disponibilidad-municipalidad-guaymallen-marzo-2023) |
| 22/12 | mar | 12:00 | 559 | Entra N9 | Datos y telefonía en un edificio nuevo: cuántos puestos de cada uno | 101 | [UM-3144](https://www.ultimamilla.com.ar/antecedentes/3144/corrientes-debiles-y-electricas-para-casa-de-la-salud-de-la-mujer) |
| 23/12 | mié | 12:00 | 560 | Entra N11 | Control de acceso para un pañol de obra: qué probar antes de recibirlo | 102 | [UM-3104](https://www.ultimamilla.com.ar/antecedentes/3104/control-de-acceso-para-panol-y-taller-de-trabajo-en-campo-de-vuelo-para-aeropuertos-argentina-2000) |
| 24/12 | jue | 17:00 | 561 | Queda | Qué pregunta resolver antes de compartir archivos grandes con un proveedor | 106 | — |
| 25/12 | vie | 12:00 | 562 | Queda | Qué medir antes de cambiar los tickets de impresoras entre sucursales | 105 | — |
| 26/12 | sáb | 17:00 | 563 | Queda | Cuándo cuesta menos archivar datos viejos que mantenerlos en el sistema operativo | 106 | — |
| 27/12 | dom | 12:00 | 564 | Queda | Qué comprobar antes de que dos sistemas intercambien órdenes en CSV | 104 | — |
| 28/12 | lun | 12:00 | 565 | Entra N3 | Mantener la detección de incendios en un hospital que no puede cerrar | 107 | [UM-3101](https://www.ultimamilla.com.ar/antecedentes/3101/mantenimiento-critico-de-sistemas-de-deteccion-hospital-a-italo-perrupato-diciembre-2024) |
| 29/12 | mar | 17:00 | 566 | Cambia | Qué pedir al comprar un control de acceso que pueda cambiar de software | 102 | [UM-3275](https://www.ultimamilla.com.ar/antecedentes/3275/control-de-acceso-para-edifico-natania-mendoza) |
| 30/12 | mié | 12:00 | 567 | Cambia | Cómo revisar que una cámara IP se pueda incorporar a otro grabador | 102 | [UM-3078](https://www.ultimamilla.com.ar/antecedentes/3078/camaras-de-cctv-ip-para-fundacion-coprosamen) |
| 31/12 | jue | 17:00 | 568 | Cambia | Qué planos, rótulos y mediciones pedir al recibir una obra de cableado | 101 | [UM-3102](https://www.ultimamilla.com.ar/antecedentes/3102/corrientes-debiles-y-electricas-para-el-hospital-de-tupungato-general-las-heras) |
| 1/1 | vie | 12:00 | 569 | Queda | Cómo ensayar la portabilidad de un formulario web con datos reales protegidos | 104 | — |
| 2/1 | sáb | 12:00 | 570 | Cambia | Medir un enlace entre dos sedes antes de culpar a la videollamada | 103 | [UM-3624](https://www.ultimamilla.com.ar/antecedentes/3624/enlace-punto-a-punto-entre-nucete-y-chalet) |
| 3/1 | dom | 17:00 | 571 | Cambia | Cómo calcular lo que cuesta conservar un video por más días | 102 | [UM-3365](https://www.ultimamilla.com.ar/antecedentes/3365/aeropuertos-telecomunicaciones-remplazo-de-dvr-finca-lecumberri-srl) |
| 4/1 | lun | 12:00 | 572 | Entra N7 | Cableado Cat. 6 LSZH en un hospital: qué revisar al recibirlo | 101 | [UM-3103](https://www.ultimamilla.com.ar/antecedentes/3103/corrientes-debiles-y-electricas-para-el-hospital-uspallata) |
| 5/1 | mar | 17:00 | 573 | Entra N17 | Telefonía IP en un hospital: trama SIP, licencias y soporte | 103 | [UM-3282](https://www.ultimamilla.com.ar/antecedentes/3282/puesta-en-marcha-trama-sip-central-telefonica) |
| 6/1 | mié | 12:00 | 574 | Entra N4 | Un mismo criterio de mantenimiento de incendios para sedes en varias provincias | 107 | [UM-3097](https://www.ultimamilla.com.ar/antecedentes/3097/mantenimiento-critico-de-sistemas-de-deteccion-aeropuertos-argentina-2000-enero-2025) |
| 7/1 | jue | 12:00 | 575 | Entra N12 | Encuadre de una cámara sobre un puesto de cobro | 102 | [UM-3140](https://www.ultimamilla.com.ar/antecedentes/3140/desarrollo-de-software-y-digitalizacion-de-procesos-aeropuertos-argentina-2000-2) |
| 8/1 | vie | 17:00 | 576 | Entra N15 | Cableado de datos y tableros eléctricos en la misma obra hospitalaria | 108 | [UM-3085](https://www.ultimamilla.com.ar/antecedentes/3085/cableado-estructurado-redes-de-datos-tableros-electricos-para-hospital-perrupato-escuela-de-medicina) |
| 9/1 | sáb | 12:00 | 577 | Queda | Cómo comprobar que la compresión de imágenes conserva lo que necesita una inspección | 104 | — |
| 10/1 | dom | 12:00 | 578 | Queda | Qué prueba hacer antes de sacar una aplicación detrás de un proxy a Internet | 101 | — |
| 11/1 | lun | 17:00 | 579 | Entra N5 | Trasladar una central de incendio en una bodega sin dejar zonas sin vigilancia | 107 | [UM-3262](https://www.ultimamilla.com.ar/antecedentes/3262/soporte-de-infraestructura-it-de-alta-disponibilidad-bodega-caro-febrero-2022) |
| 12/1 | mar | 12:00 | 580 | Entra N13 | Cuándo conviene recablear cámaras en lugar de reemplazarlas | 102 | [UM-3117](https://www.ultimamilla.com.ar/antecedentes/3117/implementacion-de-redes-de-datos-y-fibra-optica-jose-nucete-e-hijos-sa-2) |
| 13/1 | mié | 17:00 | 581 | Entra N8 | Tendido aéreo por postes dentro de un predio industrial | 101 | [UM-3460](https://www.ultimamilla.com.ar/antecedentes/3460/implementacion-de-redes-de-datos-y-fibra-optica-la-agricola-sa) |
| 14/1 | jue | 12:00 | 582 | Cambia | Por qué una batería nueva no alcanza para estimar la autonomía de un rack | 108 | [UM-3479](https://www.ultimamilla.com.ar/antecedentes/3479/desarrollo-de-software-y-digitalizacion-de-procesos-triunfo-cooperativa-de-seguros-limitada-3) |
| 15/1 | vie | 12:00 | 583 | Entra N16 | Ampliar la detección de incendios en un aeropuerto en operación | 107 | [UM-3111](https://www.ultimamilla.com.ar/antecedentes/3111/aeropuerto-de-san-juan-sdi-control-de-acceso-sala-de-bomb) |
| 16/1 | sáb | 17:00 | 584 | Queda | Qué revisar antes de depender de una app móvil que un tercero publica por vos | 104 | — |
| 17/1 | dom | 12:00 | 585 | Queda | Cómo conservar fichas técnicas consultables cuando una web cambia de plataforma | 104 | — |

Totales del calendario: 17 Queda · 9 Cambia · 18 Entra = 44. Los ids, slugs, portadas y fuentes de las 18 reemplazadas se redefinen al cargar las nuevas. Este documento no modifica el CMS.

### Pasos para aplicar (cuando Martín apruebe)

1. Confirmar las firmas por rol y los datos marcados «a confirmar con Martín».
2. Antes del 14/12: redactar N1, N6, N10 y N14 y cambiar los turnos 551 a 554 en el CMS. La 548 se ajusta antes del 11/12 o sale como está.
3. Verificar ediciones y cláusulas de NFPA 72, TIA-568/569/606, IEC 62676-4, normas IEC de cables LSZH y reglamentación AEA en cada nota que las cite.
4. Agregar en `blogTopicTaxonomy.ts` los clusters de Hotelería y turismo y de Comercio y retail (cambio de código con su PR).
5. Después de cada salida, repetir el control público que se usó el 7 y 8/12 (HTTP 200, portada, enlaces), sumando el control de que el enlace a la obra responda 200.
