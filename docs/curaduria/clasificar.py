import json,re,collections,csv,sys,unicodedata
S='/private/tmp/claude-501/s/687772611697/scratchpad'
d=json.load(open(S+'/cases.json')); cases=d if isinstance(d,list) else next(v for v in d.values() if isinstance(v,list))
snap=json.load(open('src/data/snapshots/antecedentes.json')); snap=snap if isinstance(snap,list) else (snap.get('data') or next(v for v in snap.values() if isinstance(v,list)))
raw={int(i['id']):i for i in snap}
ccp=json.load(open('src/data/catalogCasePresentation.json'))
dest={int(x) for x in open(S+'/cur/destacados.txt').read().split()}
scan={}
for l in open(S+'/cur/scan.txt'):
    m=re.match(r'(\d+) alcance=(\d) img=(\S+)',l)
    if m: scan[int(m.group(1))]=(int(m.group(2)),m.group(3))
def n(s): return unicodedata.normalize('NFD',s or '').encode('ascii','ignore').decode().lower()
titles=collections.Counter(n(c['title']).strip() for c in cases)
clientes=collections.Counter(c['client'] for c in cases)
INTERNA=re.compile(r'presupuesto|cotizar|hay que|fecha de evento|\bprueba\b|borrador|^\W*$|\badicional\b\s*$')
MENOR=re.compile(r'\b(monitor\b|pc\b|computadora|notebook|disco|ssd|memoria|ram\b|toner|cartucho|licencia|mouse|teclado|conector|insumo|comodato|alquiler|visita tecnica|asistencia tecnica|headset|bateria|balun|fuente de alimentacion|configuracion de llaveros|impresora|webcam|camaras web|lector de barra)')
OBRA=re.compile(r'(corrientes debiles|instalacion|montaje|provision e instalacion|colocacion|reubicacion|traslado|reparacion|adecuacion|monitoreo|instalacion|tendido|implementacion|desarrollo|proyecto|ingenieria|sistema|cableado|deteccion|camaras|cctv|tablero|enlace|red\b|redes|fibra|central|porteria|control de acceso|data center|centro de datos|rack|telefonia|radioenlace|wifi|wi-fi|ups|puesta a tierra|software|portal|obra|remodelacion|ampliacion|mantenimiento|soporte)')
PERSONA=re.compile(r'^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(,)? [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+( [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)*$|^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+$')
ORG=re.compile(r'\b(s\.?a\.?|s\.?r\.?l|saci|ute|municipalidad|hospital|bodega|fundacion|cooperativa|consorcio|fideicomiso|gobierno|ministerio|universidad|direccion|camara|club|inta|afip|atm|itc|construcciones|obras|desarrollos|diego)\b',re.I)
PERSONAS={'Andrea Molina','Bellin Molinaro Israel Pablo','Martinez Mauro Fernando','Sanjuan, Daniel Alberto','Diego','DG Solutions (Gimenez Daniel Ricardo)'}
def base(t): return n(re.sub(r'\s*[·\-–]\s*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|\d{4}).*$','',(t or '').lower())).strip()
grupo=collections.Counter((c['client'],base(c['title'])) for c in cases)
rows=[]
for c in cases:
    i=c['id']; t=n(c['title']); r=raw.get(i,{})
    desc=re.sub(r'Cliente:.*$','',r.get('Descripcion') or '',flags=re.S)
    desc=re.sub(r'Ejecuci[oó]n integral de|asegurando continuidad operativa.*|Soluci[oó]n implementada por.*','',desc)
    extra=[w for w in re.findall(r'\w{4,}',n(desc)) if w not in t]
    parts=(ccp.get(str(i)) or {}).get('parts') or []
    qty=any(p.get('qty') for p in parts) or bool(re.search(r'\b\d+\s*(puestos|camaras|bocas|metros|m\b|km|tableros|centrales|detectores|estaciones|racks?|enlaces|puntos|telefonos)',n(c['title']+' '+desc)))
    alc,img=scan.get(i,(0,'?'))
    cli=c['client']; persona=cli.strip() in PERSONAS
    clon=titles[t.strip()]>=3
    motivo=[]
    if INTERNA.search(t): nivel='D'; motivo.append('nota interna o presupuesto')
    elif MENOR.search(t) and not re.search(r'(proyecto|instalacion de (sistema|red)|ingenieria)',t): nivel='C'; motivo.append('provisión o tarea menor')
    elif i in dest: nivel='A'; motivo.append('obra destacada curada')
    elif grupo[(cli,base(c['title']))]>=2 and cli!='Cliente Confidencial': nivel='G'; motivo.append(f"agrupar: {grupo[(cli,base(c['title']))]} registros del mismo trabajo")
    elif False: nivel='A'; motivo.append('obra destacada curada')
    elif qty and cli!='Cliente Confidencial' and not persona and (img in('aprobada',) or alc): nivel='A?'; motivo.append('cantidades + cliente identificado')
    elif cli=='Cliente Confidencial' and clon and not qty: nivel='C'; motivo.append('cliente confidencial con título genérico')
    elif len(t.split())<=3 and not qty and not re.search(r'(sistema|proyecto|red|enlace|obra)',t): nivel='C'; motivo.append('título de una o dos palabras sin alcance')
    elif clon and len(extra)<4: nivel='C'; motivo.append('título genérico repetido sin descripción')
    elif OBRA.search(t) or len(extra)>=4: nivel='B'; motivo.append('intervención real')
    else: nivel='C'; motivo.append('sin alcance identificable')
    acciones=[]
    if persona: acciones.append('anonimizar cliente (persona física)')
    if c['sector'] in ('Servicios IT','',None): acciones.append('asignar sector')
    if nivel in('A?','B') and len(extra)<4 and not qty: acciones.append('redactar alcance')
    if img=='generada' and nivel in('A','A?'): acciones.append('foto propia')
    rows.append(dict(id=i,nivel=nivel,motivo='; '.join(motivo),acciones='; '.join(acciones),titulo=c['title'],cliente=cli,sector=c['sector'],anio=c['date'][:4],obras_cliente=clientes[cli],imagen=img,calidad_catalogo=c['quality'],url=c['url']))
cnt=collections.Counter(r['nivel'] for r in rows); print(cnt)
print('personas físicas:',sum('persona' in r['acciones'] for r in rows), sorted({r['cliente'] for r in rows if 'persona' in r['acciones']}))
print('asignar sector:',sum('asignar sector' in r['acciones'] for r in rows), ' redactar:',sum('redactar' in r['acciones'] for r in rows))
for nv in ['G','C']:
    ej=[r for r in rows if r['nivel']==nv]; print('\n==',nv,len(ej))
    for r in ej[:14]: print(' ',r['id'],r['anio'],r['titulo'][:70],'|',r['cliente'][:28],'|',r['motivo'])
with open(S+'/cur/curaduria.csv','w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(rows[0])); w.writeheader(); w.writerows(sorted(rows,key=lambda r:(r['nivel'],r['cliente'],r['id'])))
