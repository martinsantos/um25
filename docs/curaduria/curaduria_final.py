"""Curaduría final del archivo de obras (9/12/2026).

Parte de la clasificación automática (clasificacion-520-20261209.csv) y aplica la revisión
manual hecha con el criterio acordado con Martín (criterio-curaduria-20261209.md).
Uso: python3 docs/curaduria/curaduria_final.py
Escribe docs/curaduria/curaduria-final-20261209.csv
"""
import csv
import collections
import os

BASE = os.path.dirname(os.path.abspath(__file__))
rows = {int(r['id']): r for r in csv.DictReader(open(os.path.join(BASE, 'clasificacion-520-20261209.csv')))}

# Trabajos continuos: una sola ficha pública por grupo (la cabecera); el resto queda como registro del grupo.
GRUPOS = {
    'aa2000-monitoreo': ('Monitoreo de seguridad electrónica en el Aeropuerto de Mendoza', 3093,
                         [3414, 3340, 3212, 3137, 3093, 3095]),
    'aa2000-deteccion': ('Mantenimiento de detección de incendios en aeropuertos de AA2000', 3097,
                         [3346, 3197, 3130, 3097, 3229, 3231, 3087, 3336, 3572, 3335, 3527, 3531]),
    'aa2000-cctv': ('Mantenimiento y ampliación del CCTV en aeropuertos de AA2000', 3122,
                    [3278, 3610, 3385, 3287, 3122, 3257, 3065, 3088]),
    'aa2000-redes': ('Redes de datos y fibra en el Aeropuerto de Mendoza', 3107,
                     [3291, 3337, 3107, 3068, 3080, 3644]),
    'afip-deteccion': ('Detección de incendios y monitoreo en sedes de AFIP', 3388,
                       [3388, 3267, 3108, 3177]),
    'cela-deteccion': ('Mantenimiento de detección de incendios en el casino y hotel', 3090,
                       [3427, 3120, 3324, 3090, 3302, 3240, 3167, 3071, 3185, 3129, 3417, 3217, 3142, 3098,
                        3325, 3303, 3124, 3077, 3652, 3582]),
    'caro-deteccion': ('Detección de incendios en Bodega Caro', 3262,
                       [3295, 3416, 3262, 3410, 3341, 3407, 3424, 3352]),
    'schestakow-telefonia': ('Telefonía IP del Hospital Schestakow', 3282,
                             [3282, 3152, 3255, 3118, 3607, 3280]),
    'schestakow-deteccion': ('Detección de incendios del Hospital Schestakow', 3189, [3189, 3223]),
    'perrupato-deteccion': ('Detección de incendios del Hospital Perrupato', 3101,
                            [3101, 3096, 3114, 3112, 3373, 3487, 3216, 3259, 3583, 3645, 3332]),
    'nucete-cctv': ('CCTV en la planta de José Nucete e Hijos', 3117,
                    [3263, 3359, 3113, 3117, 3597, 3358, 3351, 3598]),
    'nucete-soporte': ('Soporte IT y servidores para José Nucete e Hijos', 3249,
                       [3249, 3311, 3369, 3238, 3252]),
    'guaymallen-web': ('Sitio web de la Municipalidad de Guaymallén', 9002,
                       [3343, 3132, 3083, 9002, 3265, 3476]),
    'guaymallen-telefonia': ('Central telefónica y soporte de la Municipalidad de Guaymallén', 3188,
                             [3188, 3125, 3079, 3535, 3445, 3629, 3600]),
    'guaymallen-redes': ('Redes de datos de la Municipalidad de Guaymallén', 3230, [3562, 3230, 3446]),
    'godoycruz-redes': ('Redes de datos de la Municipalidad de Godoy Cruz', 3201, [3491, 3201]),
    'sanmartin-redes': ('Redes y fibra de la Municipalidad de General San Martín', 3277, [3285, 3277]),
    'premix-fibra': ('Fibra óptica en la planta de Premix', 3143, [3148, 3162, 3143]),
    'kamet-redes': ('Redes de datos en las oficinas de Kamet', 3170, [3186, 3294, 3170, 3609, 3228]),
    'aroma-soporte': ('Soporte IT para La Casa del Aroma', 3331, [3500, 3379, 3331, 3440]),
    'aroma-software': ('Sistema de ventas de La Casa del Aroma', 3457, [3380, 3457, 3428, 3664]),
    'headcomm-redes': ('Redes de datos para sucursales de Yaguar', 3099, [3099, 3082]),
    'pellegrini-deteccion': ('Detección de incendios en Torre Pellegrini', 3283, [3283, 3106, 3105, 3154, 3153]),
    'thays-deteccion': ('Detección de incendios en Torre Thays', 3066, [3066, 3067, 3245]),
    'sanjuan-aeropuerto': ('Detección de incendios y accesos en el Aeropuerto de San Juan', 3111,
                           [3254, 3076, 3111, 3174, 3172, 3179]),
    'empreton': ('Conectividad para Empretón', 3213, [3213, 3151]),
    'godoy-software': ('Software para el Fideicomiso Pedro J. Godoy', 3150, [3145, 3150]),
    'maipu-web': ('Sitio web de la Municipalidad de Maipú', 3449, [3449, 3513]),
    'tupungato-enlaces': ('Enlaces inalámbricos para la Municipalidad de Tupungato', 3268, [3268, 3300]),
    'canandes-salud': ('Detección de incendios en centros de salud', 3473, [3473, 3469]),
    'fuesmen-2025': ('Cableado estructurado en sedes de salud de FUESMEN (2025)', 3073, [3073, 3075, 3074]),
    'lecumberri-cctv': ('CCTV en Finca Lecumberri', 3365, [3432, 3630, 3365]),
}

# Presupuestos, cotizaciones y registros que no son obras.
D = {3448, 3636, 3642, 3402, 3651, 3653, 3654, 3655, 3447, 3659, 3646, 3472, 3658, 3648, 3662, 3522, 3666}

# Registros: provisión menor, asistencia puntual, evento o título genérico sin datos.
C = {
    3564, 3504, 3438, 3219, 3536, 3519, 3501, 3634, 3558, 3169, 3526, 3453, 3121, 3544, 3441, 3204, 3232, 3258,
    3146, 3110, 3180, 3514, 3234, 3510, 3575, 3576, 3539, 3525, 3556, 3566, 3593, 3115, 3175, 3660, 3480, 3330,
    3261, 3567, 3398, 3381, 3515, 3422, 3657, 3281, 3168, 3091, 3393, 3429, 3356, 3494, 3220, 3415, 3489, 3109,
    3375, 3418, 3435, 3506, 3202, 3322, 3615, 3611, 3260, 3434, 3276, 3464, 3128, 3456, 3194, 3592, 3431, 3419,
    3485, 3554, 3484, 3349, 3290, 3474, 3498, 3127, 3458, 3243, 3081, 3135, 3497, 3307, 3181, 3222, 3395, 3455,
    3663, 3390, 3499, 3512, 3670,
}

# Registros que la regla dejó afuera y son intervenciones reales.
B = {3409, 3672, 3529, 3320, 3344, 3516, 3606, 3632, 3451, 3363, 3196, 3100, 3166, 3309, 3401, 9001, 3211,
     3460, 3437, 3479, 3430, 3468, 3463, 3338, 3370, 3436, 3064, 3348, 3624, 3384, 3421, 3319, 3364, 3603,
     3573, 3547, 3288, 3507, 3561, 3546, 3532, 3403, 3405, 3529, 3632}

# Obras con alcance suficiente para pasar a referencia cuando tengan necesidad, decisión y entrega con fuente.
CANDIDATAS_A = {3097, 3111, 3436, 3064, 3348, 3624, 3384, 3421, 3319, 3364, 3603, 3463, 3573, 3409, 3090,
                3101, 3073, 3460, 9001}

CLIENTES = {
    'Municipalidad Guaymallén': 'Municipalidad de Guaymallén',
    'Hospital a Italo Perrupato': 'Hospital Ítalo Perrupato',
    'Consorcio Propietarios Edificio Torre Thays': 'Consorcio Torre Thays',
    'Gobierno de la Provincia de Mendoza': 'Gobierno de Mendoza',
    'Bodegas y Viñedo Santa Elena S.R.L.': 'Bodegas y Viñedos Santa Elena S.R.L.',
    'Aeropuerto de Mendoza': 'Aeropuertos Argentina 2000',
    'Municipalidad de Gral San Martín': 'Municipalidad de General San Martín',
    'Telecombtw S.a': 'Telecombtw S.A.',
    'Cliente Confidencial': 'Cliente reservado',
    'Construcciones': 'Cliente reservado',
    'DG Solutions (Gimenez Daniel Ricardo)': 'DG Solutions',
    'Andrea Molina': 'Cliente particular',
    'Bellin Molinaro Israel Pablo': 'Cliente particular',
    'Martinez Mauro Fernando': 'Cliente particular',
    'Sanjuan, Daniel Alberto': 'Cliente particular',
    'Diego': 'Cliente particular',
}

# Sector por cliente cuando el registro está en «Servicios IT» o mal asignado.
# Hotelería y turismo y Comercio y retail: sectores del archivo creados el 9/12 (src/data/propuesta/archiveSectors.ts).
# Triunfo Seguros, Camer y Eqalq van a Comercio y retail (decisión de Martín).
SECTOR_CLIENTE = {
    'Cela S.A.': 'Hotelería y turismo', 'Fuente Mayor S.A.': 'Hotelería y turismo',
    'La Casa del Aroma S.A.': 'Comercio y retail', 'Mendoza Fiduciaria S.A.': 'Gobierno',
    'Triunfo Cooperativa de Seguros Limitada': 'Comercio y retail', 'Camer S.A.': 'Comercio y retail', 'Eqalq S.R.L.': 'Comercio y retail',
    'José Nucete e Hijos S.A.': 'Industria', 'Cervecería y Maltería Quilmes': 'Industria',
    'Obras S.R.L.': 'Industria', 'Premix S.A.': 'Industria', 'Flexcolor S.R.L.': 'Industria',
    'Energe S.A.': 'Industria', 'Laboratorio Químicos S.R.L.': 'Industria', 'Leoncio Arizu': 'Bodegas',
    'Finca Lecumberri S.R.L.': 'Bodegas', 'Procon S.R.L.': 'Constructoras', 'Kristich Desarrollos': 'Constructoras',
    'Allex S.A.': 'Industria', 'Gani S.A.': 'Industria', 'Canandes S.A.': 'Salud', 'Marsch S.A.': 'Industria',
    'RAC S.R.L.': 'Constructoras', 'Universidad del Aconcagua': 'Gobierno', 'TDS · True Digital Systems S.A.': 'Industria',
    'Fundación Santa María': 'Salud', 'Fundación ArgenInta': 'Gobierno', 'Bate Soluciones Integrales': 'Salud',
    'Dar Salud Mar del Plata S.R.L.': 'Salud', 'Cámara de Comercio Industria y Agricultura de San Martín': 'Industria',
    'Universidad Juan Agustín Maza': 'Gobierno', 'Municipalidad de Gral San Martín': 'Gobierno',
}
PALABRAS_SECTOR = [
    ('aeropuerto', 'Aeropuertos'), ('campo de vuelo', 'Aeropuertos'), ('helipuerto', 'Aeropuertos'),
    ('hospital', 'Salud'), ('clínica', 'Salud'), ('salud', 'Salud'), ('bodega', 'Bodegas'),
    ('edificio', 'Constructoras'), ('obrador', 'Constructoras'), ('torre', 'Constructoras'),
    ('municip', 'Gobierno'), ('policial', 'Gobierno'), ('riego', 'Gobierno'), ('planta', 'Industria'),
    ('hotel', 'Hotelería y turismo'), ('casino', 'Hotelería y turismo'), ('local comercial', 'Comercio y retail'),
]

POR_ID = {**{i: 'Hotelería y turismo' for i in (3194, 3286)}, **{i: 'Comercio y retail' for i in (3082, 3099, 3171, 3383)}}

grupo_de = {}
for clave, (titulo, cabecera, miembros) in GRUPOS.items():
    for i in miembros:
        grupo_de[i] = clave

dominante = collections.defaultdict(collections.Counter)
for r in rows.values():
    if r['sector'] not in ('Servicios IT', ''):
        dominante[r['cliente']][r['sector']] += 1

salida = []
for i, r in rows.items():
    nivel = r['nivel']
    motivo = r['motivo']
    if i in D:
        nivel, motivo = 'D', 'presupuesto, cotización o registro que no es una obra'
    elif nivel == 'A':
        pass
    elif i in grupo_de:
        nivel = 'G'
        motivo = 'trabajo continuo: ' + GRUPOS[grupo_de[i]][0]
    elif i in B:
        nivel, motivo = 'B', 'intervención real (revisión manual)'
    elif i in C:
        nivel, motivo = 'C', 'registro: provisión, asistencia puntual o título genérico sin datos (revisión manual)'
    elif nivel == 'G':
        nivel, motivo = 'C', 'registro sin grupo asignado (revisión manual)'
    grupo = grupo_de.get(i, '')
    cabecera = 'sí' if grupo and GRUPOS[grupo][1] == i else ''
    cliente = CLIENTES.get(r['cliente'], r['cliente'])
    sector = r['sector']
    if sector in ('Servicios IT', '') or r['cliente'] in ('Cela S.A.', 'La Casa del Aroma S.A.', 'Triunfo Cooperativa de Seguros Limitada'):
        sector = SECTOR_CLIENTE.get(r['cliente']) or ''
        if not sector:
            t = r['titulo'].lower()
            sector = next((s for k, s in PALABRAS_SECTOR if k in t), '')
        # «Cliente Confidencial» reúne clientes distintos: no hereda un sector dominante.
        if not sector and dominante[r['cliente']] and r['cliente'] != 'Cliente Confidencial':
            sector = dominante[r['cliente']].most_common(1)[0][0]
        sector = sector or 'a definir'
    if i in POR_ID:
        sector = POR_ID[i]
    publica = nivel in ('A', 'B') or cabecera == 'sí'
    salida.append({
        'id': i, 'nivel': nivel, 'publica': 'sí' if publica else 'no',
        'grupo': grupo, 'titulo_grupo': GRUPOS[grupo][0] if grupo else '', 'cabecera_grupo': cabecera,
        'candidata_A': 'sí' if i in CANDIDATAS_A and nivel in ('B', 'G') else '',
        'titulo': r['titulo'], 'cliente_original': r['cliente'], 'cliente_publico': cliente,
        'sector_original': r['sector'], 'sector_propuesto': sector, 'anio': r['anio'], 'motivo': motivo,
        'url': r['url'],
    })

salida.sort(key=lambda x: ('ABGCD'.index(x['nivel']), x['cliente_publico'], x['id']))
with open(os.path.join(BASE, 'curaduria-final-20261209.csv'), 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(salida[0]))
    w.writeheader()
    w.writerows(salida)

n = collections.Counter(x['nivel'] for x in salida)
print('niveles', dict(n))
print('fichas públicas (A + B + cabeceras G):', sum(x['publica'] == 'sí' for x in salida))
print('grupos:', len(GRUPOS), '· candidatas A:', sum(bool(x['candidata_A']) for x in salida))
print('sector a definir:', sum(x['sector_propuesto'] == 'a definir' for x in salida))
print('hotelería y turismo:', sum(x['sector_propuesto'] == 'Hotelería y turismo' for x in salida), '· comercio y retail:', sum(x['sector_propuesto'] == 'Comercio y retail' for x in salida))
pub = [x for x in salida if x['publica'] == 'sí']
print('sectores de fichas públicas:', collections.Counter(x['sector_propuesto'] for x in pub).most_common())
print('años de fichas públicas:', sorted(collections.Counter(x['anio'] for x in pub).items()))
faltan = [g for g, (_, cab, miem) in GRUPOS.items() if cab not in miem or any(m not in rows for m in miem)]
print('grupos con errores:', faltan)
