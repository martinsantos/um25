import { wifiApplication } from './wifiWorks';
import type { Story } from './isoData';
import { catalogPresentationFor } from "../../data/catalogCasePresentation";
import { casoDestacadoDe } from "../../data/propuesta/casos-destacados";
import { isNamedClient } from "./catalogEditorial";
import { despieceDe, type Despiece } from "./despiece";
import { generateSlug } from "../../utils/slugUtils.js";

const identity = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** A shared anonymous label never establishes a relationship between customers. */
export function samePublicClient(left: string, right: string): boolean {
  return (
    isNamedClient(left) &&
    isNamedClient(right) &&
    identity(left) === identity(right)
  );
}

/** Editorial additions cannot override a changed or anonymized live CMS identity. */
export function publicCaseFor(story: { id: number; client: string }) {
  const detail = casoDestacadoDe(story.id);
  return detail && samePublicClient(detail.client, story.client)
    ? detail
    : undefined;
}

// Copy edits match the complete incoming title so later CMS edits keep precedence.
const archiveHeadings = new Map([
  ['Adicional · Detector de humo, incluye canalización y cableado', 'Detector de humo con canalización y cableado'],
  ['H. Perrupato · Reparación de central de detección de incendio', 'Reparación de la central de detección de incendios del Hospital Perrupato'],
  ['Colocación de 4 cámaras más en oficinas de ciudad, 3 dias de trabajo', 'Ampliación del CCTV con cuatro cámaras en oficinas'],
  ['SDI · Galpones', 'Detección de incendios en galpones'],
  ['Conexión Obradores con WIFI', 'Conexión Wi-Fi para obradores'],
  ['Adecuación de red de datos · Estadio Malvinas', 'Adecuación de la red de datos del Estadio Malvinas'],
  ['2 Cámaras Web y 2 Lector de barra', 'Dos cámaras web y dos lectores de códigos de barras'],
  ['Reemplazo de 3 · Detectores Fotoeléctricos Notifier Modelo FSP-851R', 'Reemplazo de tres detectores fotoeléctricos Notifier FSP-851R'],
  ['Balun CCTV · Cantidad: 5', 'Cinco balunes para CCTV'],
  ['Tendido de FO', 'Tendido de fibra óptica'],
  ['Baterias y UPS para central de detección de incendio', 'Baterías y UPS para central de detección de incendio'],
  ['Telefonía IP WIFI', 'Telefonía IP por Wi-Fi'],
  ['Traslado de Central de Detección de Incendio', 'Traslado de una central de detección de incendios'],
  ['Provisión de Cámara de seguridad', 'Provisión de una cámara de seguridad'],
  ['Provisión de equipamiento para periodo 2016', 'Provisión de equipamiento para el período 2016'],
  ['Alquiler Telefonos IP', 'Alquiler de teléfonos IP'],
  ['Obrador Carcel Federal', 'Obrador de la cárcel federal'],
  ['Tablero Banco de capacitores · Sala de Maquina', 'Tablero del banco de capacitores en la sala de máquinas'],
]);

const networkHeading = 'Implementación de Redes de Datos y Fibra Óptica';
const supportHeading = 'Soporte de Infraestructura IT de Alta Disponibilidad';

// Match the existing heading and description as well as the public identity.
// A CMS edit to the scope takes precedence over the editorial heading.
const eventSupport = {
  client: 'Cela S.A.', heading: supportHeading,
  summary: 'vento para 200 personas mas dos puestos fijos con soporte por 4 dias d',
  title: 'Soporte en sitio para un evento de 200 personas',
  introduction: 'Cubrimos las cuatro jornadas con dos puestos fijos de asistencia técnica, del 9 al 12 de abril.',
};

const scopeHeadings: Readonly<Record<number, { client: string; heading: string; summary: string; title: string }>> = {
  3112: {
    client: 'Hospital a Italo Perrupato', heading: 'Soporte técnico de detección de incendios',
    summary: 'Soporte técnico del sistema de detección de incendios del Hospital Perrupato.',
    title: 'Soporte de detección de incendios en el Hospital Perrupato',
  },
  3142: {
    client: 'Cela S.A.', heading: 'Soporte técnico de detección de incendios',
    summary: 'Soporte técnico del sistema de detección de incendios del Hotel Sheraton de Mendoza.',
    title: 'Soporte de detección de incendios en el Sheraton de Mendoza',
  },
  3202: {
    client: 'Hospital Luis Laggomaggiore', heading: networkHeading,
    summary: 'LICITACIÓN PUBLICA CONTRATACION PROYECTO DE CABLEADO RED INFORMÀTICA',
    title: 'Licitación para cablear la red informática del Hospital Laggomaggiore',
  },
  3222: {
    client: 'Marsch S.A.', heading: 'Mantenimiento Crítico de Sistemas de Detección',
    summary: 'Mantenimiento del sistema de detección de incendio.',
    title: 'Mantenimiento del sistema de detección de incendio',
  },
  3223: {
    client: 'Hospital Teodoro Schestakow', heading: 'Soporte técnico de detección de incendios',
    summary: 'Soporte técnico del sistema de detección de incendios para el Hospital Teodoro Schestakow.',
    title: 'Soporte de detección de incendios en el Hospital Schestakow',
  },
  3308: {
    client: 'Natania Coop. de Vivienda Consumo y Crédito Ltda.', heading: 'Sistema de portería',
    summary: 'Sistema de portería para Natania.',
    title: 'Sistema de portería para Natania',
  },
  3350: {
    client: 'Los Silos Club S.A.', heading: 'Gestión y Monitoreo de Seguridad Electrónica',
    summary: 'Soporte técnico mensual para el sistema de CCTV.',
    title: 'Soporte mensual del sistema de CCTV',
  },
  3356: {
    client: 'DG Solutions (Gimenez Daniel Ricardo)', heading: supportHeading,
    summary: 'Soporte para sucursales de banco Galicia Mendoza, San Juan y San Luis.',
    title: 'Soporte para sucursales de Banco Galicia en Cuyo',
  },
  3375: {
    client: 'Procon S.R.L.', heading: 'Desarrollo de Software y Digitalización de Procesos',
    summary: 'Sistema de audio para el SUM del edificio Mitre: seis parlantes y un amplificador.',
    title: 'Sistema de audio para el SUM del edificio Mitre',
  },
  3395: {
    client: 'Obras S.R.L.', heading: supportHeading,
    summary: 'Servicio mensual de soporte de infraestructura IT.',
    title: 'Soporte mensual de infraestructura IT',
  },
  3415: {
    client: 'Aeropuertos Argentina 2000', heading: supportHeading,
    summary: 'Servicio de Mantenimiento del sistema de detección de incendio - Aero',
    title: 'Mantenimiento del sistema de detección de incendios',
  },
  3418: {
    client: 'Procon S.R.L.', heading: networkHeading,
    summary: 'Alquiler de infraestructura de cableado estructurado.',
    title: 'Alquiler de infraestructura de cableado estructurado',
  },
  3429: eventSupport,
  3460: {
    client: 'La Agrícola S.A.', heading: networkHeading,
    summary: 'Cableado exterior por postes - 3 tendidos nuevos 4 - 1 a recuperar si es posible - switch 16b 150W ubiquiti 1 bandeja fija si no hay switch para contener las fuentes.',
    title: 'Cableado exterior por postes para La Agrícola',
  },
  3468: {
    client: 'Triunfo Cooperativa de Seguros Limitada', heading: 'Sistema de portería',
    summary: 'Sistema de portería para Triunfo Cooperativa de Seguros.',
    title: 'Sistema de portería para Triunfo Cooperativa de Seguros',
  },
  3489: {
    client: 'Procon S.R.L.', heading: supportHeading,
    summary: 'Soporte IT de nivel 1 en las oficinas de Procon.',
    title: 'Soporte IT de nivel 1 en oficinas de Procon',
  },
  3506: {
    client: 'Departamento General de Irrigación', heading: networkHeading,
    summary: 'cableado 380 puestos de trabajo, hay que hacer visita técnica',
    title: 'Relevamiento para cablear 380 puestos de trabajo',
  },
};

type CaseHeading = { id: number; client: string; title: string; summary?: string };

function titleFromScope(story: CaseHeading): string | undefined {
  const scope = scopeHeadings[story.id];
  if (scope && story.summary && samePublicClient(scope.client, story.client) &&
      identity(scope.heading) === identity(story.title) && identity(scope.summary) === identity(story.summary)) {
    return scope.title;
  }
  return undefined;
}

export function publicCaseTitle(story: CaseHeading) {
  if (story.id === 3624 && story.summary !== undefined && catalogPresentationFor({ ...story, summary: story.summary })?.asset === 'radio') {
    return 'Radioenlace entre Nucete y el chalet';
  }
  return (publicCaseFor(story)?.title || titleFromScope(story) || archiveHeadings.get(story.title) || story.title)
    .replace(/\bIngenieria\b/g, 'Ingeniería')
    .replace(/\bdebiles\b/g, 'débiles');
}

/** The destination is present only for the reviewed DTP installation. */
export function residentialSystemLink(story: Story, code: string) {
  if (story.id !== 3588 || !story.serviceCodes.includes(code) || !catalogPresentationFor(story)) return;
  if (code === '103') return { code, part: 'entry' as const, label: 'Portería IP', anchor: 'porteria-ip', title: 'Portería IP para 31 estaciones interiores en DTP Marqués' };
  if (code === '102') return { code, part: 'video' as const, label: 'Videovigilancia', anchor: 'videovigilancia', title: 'Grabación de 13 cámaras analógicas en DTP Marqués' };
  return undefined;
}

/** A URL without a valid reference can suggest a public record by its exact slug. */
export function caseAlternativesBySlug<T extends CaseHeading & { slug: string }>(
  stories: readonly T[],
  slug: string,
): T[] {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return [];
  const exact = stories.filter(story => story.slug === slug);
  if (exact.length || slug === 'item') return exact;
  return stories.filter(story => generateSlug(publicCaseTitle(story)) === slug);
}

/** Legacy exports append the customer and classification to the job description. */
export function caseIntroduction(summary: string, title: string, client: string): string {
  if (title === eventSupport.title && samePublicClient(client, eventSupport.client) && summary.trim() === eventSupport.summary) {
    return eventSupport.introduction;
  }
  const footer = /(?:^|\s)Cliente:\s*(.+?)\.\s+Sector:\s*([\p{L}\p{N} &/-]+)\.?$/iu.exec(summary);
  const customer = identity(client);
  let body = summary.trim();
  const classification = /^Para\s+(.+?)\.\s*Rubro:\s*[^.]+\.?$/iu.exec(body);
  if (classification?.[1] && customer && identity(classification[1]).replace(/ /g, '') === customer.replace(/ /g, '')) return '';

  if (footer?.[1] && customer && identity(footer[1]) === customer) {
    body = summary.slice(0, footer.index).trim();
  }
  const words = identity(body);
  if (!words || words.replace(/\bremplazo\b/g, 'reemplazo') === identity(title).replace(/\bremplazo\b/g, 'reemplazo') || words === customer ||
      (customer && identity(body.replace(/\s*\(\d+\)$/, '')) === customer)) return '';
  if (body !== summary.trim() && body.includes(':')) {
    const subject = identity(body.slice(body.indexOf(':') + 1));
    if (subject === identity(title) + ' ' + customer) return '';
  }
  // The live CMS can append the customer twice, after a classification and the job title.
  const job = identity(title);
  const subject = identity(body.includes(':') ? body.slice(body.indexOf(':') + 1) : body);
  const [prefix, suffix, extra] = subject.split(' para ');
  const dated = /^(.*) (?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) (?:19|20)\d{2}$/
    .exec(prefix || '');
  const customerKey = customer.replace(/ /g, '');
  const datedCustomer = dated?.[1]?.replace(/ /g, '') === customerKey
    && (suffix === undefined || suffix.replace(/ /g, '') === customerKey) && extra === undefined;
  if (customer && (datedCustomer || [
    `para ${customer}`, `${job} para ${customer}`, `${job} ${customer} para ${customer}`,
  ].includes(subject))) return '';
  return body;
}

/** Keep catalogue proof tied to the same published identity and dimensions as the case. */
export function directoryReference(story: Story) {
  return {
    title: publicCaseTitle(story),
    client: story.client,
    href: story.href,
    measure: publicCaseFor(story)?.evidence[0],
  };
}

export function schestakowReference(story: Pick<Story, 'id' | 'title' | 'summary' | 'client'>, contexto: 'telecomunicaciones' | 'salud') {
  if (story.id !== 3094 || !catalogPresentationFor(story)) return;
  return contexto === 'telecomunicaciones'
    ? {
      title: 'Un teléfono IP para usar sobre Wi-Fi',
      fact: 'Proveímos el terminal inalámbrico. Para llamar a otro interno, el teléfono se conecta por Wi-Fi a la red de telefonía IP.',
    }
    : {
      title: 'Atender llamadas al desplazarse por el hospital',
      fact: 'La Cooperadora recibió un teléfono IP inalámbrico. Donde hay cobertura Wi-Fi, el personal puede llevar el interno de un área a otra.',
    };
}

/** Only feature a figure when the reviewed case supports the scope of this page. */
export function openingWorkFact(story: Pick<Story, "id" | "client">, service?: string) {
  const detail = publicCaseFor(story);
  if (!detail) return;
  if (service && (!detail.parts.length || detail.parts.some(part => part.code !== service))) return;
  const measure = detail.evidence[0];
  return measure ? `${measure.value} ${measure.label}` : detail.scope.at(-1)?.description;
}

/** Apply the same verified scope wherever the sector introduces its reference work. */
export function sectorWorkSummary(story: Story, sector: string) {
  const hospital = sector === 'salud' && schestakowReference(story, 'salud');
  if (hospital) return hospital;
  const fact = sector === 'industria' && story.id === 3384 && catalogPresentationFor(story)
    ? 'Las selectoras de aceitunas necesitaban conexión a la red de planta. Tendimos el cableado y dejamos cuatro puestos de datos en esa línea.'
    : openingWorkFact(story);
  return { title: publicCaseTitle(story), fact };
}

/** Public archive titles remain searchable under their original CMS wording. */
export function archiveIdentity(story: {
  id: number; client: string; title: string; sector: string; services: string[]; summary: string; documentedScope?: boolean;
}) {
  const detail = publicCaseFor(story);
  const title = publicCaseTitle(story);
  const facts = detail?.evidence.flatMap(({ value, label, breakdown }) => [
    { value, label }, ...(breakdown ?? []),
  ]);
  const terms = [`UM-${story.id}`, story.client, story.title, story.sector, ...story.services, story.summary];
  const wireless = wifiApplication(story);
  if (wireless) terms.push('Wi-Fi', wireless.title);
  if (title !== story.title) terms.push(title);
  if (detail) {
    terms.push(detail.introduction);
    for (const { label, description } of detail.scope) terms.push(label, description);
    for (const fact of facts ?? []) terms.push(fact.value + ' ' + fact.label);
    terms.push(...detail.parts.map(({ label }) => label));
  }
  const description = caseIntroduction(story.summary, title, story.client);
  const scope = [...new Set([
    ...(detail?.scope.map(part => part.description) ?? []),
    detail?.introduction,
    description,
  ].filter((value): value is string => Boolean(value)))];
  return { title, facts, scope, reviewed: Boolean(detail), documented: Boolean(story.documentedScope || titleFromScope(story)), search: terms.join(' ') };
}

export function archiveRecord(story: Story) {
  return {
    ...archiveIdentity(story), story, id: story.id, href: story.href, sector: story.sectorSlug, services: story.serviceCodes,
    year: String(story.year), client: story.client, status: story.status,
  };
}

/** The reviewed inventory and the editorial case share the same live identity gate. */
export function caseEquipmentFor(story: {
  id: number;
  client: string;
  title: string;
  summary: string;
  serviceCodes: string[];
}): Despiece {
  const detail = publicCaseFor(story);
  if (detail) return { partes: detail.parts, origen: "registro" };
  if (story.id === 3128 && /correo.*carpetas compartidas/i.test(story.title)) {
    return {
      origen: "registro",
      taskHeading: "Qué se configuró",
      partes: [
        { key: "pantalla", code: "105", label: "Cuenta de correo" },
        { key: "servidor", code: "105", label: "Carpetas y permisos" },
      ],
    };
  }
  // Local preview: “módulo” in this case refers to software; don't render a fire module.
  if (
    story.id === 3529 &&
    /mercado pago/i.test(story.title) &&
    /notas? de pedido/i.test(story.title)
  ) {
    return {
      origen: "registro",
      taskHeading: "Funciones implementadas",
      partes: [
        { key: "pantalla", code: "104", label: "Módulo de notas de pedido" },
        { key: "servidor", code: "104", label: "Integración de pagos por API" },
      ],
    };
  }
  const reviewed = catalogPresentationFor(story);
  if (reviewed) return { origen: "registro", partes: reviewed.parts };
  const derived = despieceDe(story.title, story.summary, story.serviceCodes);
  return derived.origen === "registro"
    ? derived
    : { origen: "registro", partes: [] };
}

const textOnlyScopes = [3105, 3200, 3231, 3264, 3267, 3297, 3322, 3325, 3329, 3336, 3416, 3511, 3535, 3546, 3559, 3583, 3598, 3603, 3610, 3647, 3661];

export function illustratesCaseEquipment(id: number, scope: Despiece) {
  return !scope.taskHeading && !textOnlyScopes.includes(id);
}
