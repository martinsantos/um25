import { PUBLIC_CONTENT_REVIEWED } from '../config/publicFacts';
import { SERVICE_FAQS } from './serviceFaqs';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../config/seo';
import { canonicalUrl } from '../utils/seoUrl';
import {
  curateAntecedente,
  sortAntecedentesForPublicList,
} from '../utils/antecedentesCuration';
import { geoCommercialHubs } from './geoCommercialHubs';
import { sectorVisualOrder, sectorVisualSystem } from './sectorVisualSystem';
import { serviceVisualOrder, serviceVisualSystem } from './serviceVisualSystem';
import serviciosSnapshot from './snapshots/servicios.json';
import { getInstitutionalProofLines } from '../utils/verifiedProof';
import { buildTopicClusterDigest } from '../utils/blogTopicCases';
import { caseSeoDescription } from '../utils/caseSeo';
import {
  getBlogTopicEntries,
  latestBlogTopicDate,
  publishableServiceHubs,
} from '../utils/blogTopicMap';
import {
  getAntecedentesImageEvidenceCoverage,
  getAntecedentesImageEvidenceEntries,
  getAntecedentesImageEvidenceDatasetFromDirectus,
} from '../utils/antecedentesImageEvidence';

type Snapshot<T> = { data?: T[] } | T[];

interface SnapshotService {
  id: number;
  Titulo: string;
  Descripcion?: string;
  slug?: string;
}

interface GeoCaseInput {
  canonicalPath?: string;
  id: number;
  Titulo: string;
  Descripcion?: string;
  Cliente?: string;
  Area?: string;
  Fecha?: string;
  Servicios?: string[];
  /** Trabajo continuo: cantidad de intervenciones y período del grupo. */
  Grupo?: { count: number; firstYear: number; lastYear: number };
}

const snapshotData = <T>(snapshot: Snapshot<T>): T[] => (
  Array.isArray(snapshot) ? snapshot : snapshot.data || []
);

export const geoVersion = PUBLIC_CONTENT_REVIEWED;
export const geoCasesReviewed = '2026-12-04';

export const geoCaseReferences = [
  // Curaduría del 9/12/2026: se citan las fichas de grupo, que reúnen los registros del mismo trabajo.
  {
    id: 3282,
    title: 'UM-3282 · Telefonía IP del Hospital Schestakow',
    url: canonicalUrl('/antecedentes/3282/puesta-en-marcha-trama-sip-central-telefonica'),
    summary: 'Seis registros entre 2021 y 2023 para la telefonía del Hospital Teodoro Schestakow: puesta en marcha de la trama SIP de la central, teléfonos IP, licencias y soporte técnico.',
  },
  {
    id: 3249,
    title: 'UM-3249 · Soporte IT y servidores para José Nucete e Hijos',
    url: canonicalUrl('/antecedentes/3249/soporte-de-infraestructura-it-de-alta-disponibilidad-jose-nucete-e-hijos-sa-mayo-2022'),
    summary: 'Cinco registros entre 2020 y 2023 para José Nucete e Hijos S.A.: soporte y mantenimiento IT, un servidor de copias de seguridad y un servidor para la planta de La Rioja.',
  },
];

export const geoHubRoutes = Object.values(geoCommercialHubs).map((hub) => ({
  slug: hub.slug,
  url: canonicalUrl(`/${hub.slug}`),
  title: hub.title,
  h1: hub.h1,
  description: hub.description,
  intent: hub.intent,
  market: hub.market,
  buyerNeed: hub.buyerNeed,
  ctas: [hub.primaryCta, hub.secondaryCta],
  linkedServices: hub.services.map((service) => service.title),
  linkedSectors: hub.sectors.map((sector) => sector.title),
  evidence: hub.cases.map((item) => `${item.client}: ${item.title}`),
}));

export const geoServiceResources = snapshotData<SnapshotService>(serviciosSnapshot as Snapshot<SnapshotService>)
  .map((service) => {
    const visual = serviceVisualSystem[Number(service.id)];

    return {
      id: service.id,
      name: visual?.shortName || service.Titulo,
      canonicalName: service.Titulo,
      url: canonicalUrl(`/servicios/${service.id}`),
      summary: visual?.proof || service.Descripcion || '',
      category: visual?.eyebrow || 'Servicios IT integrales',
      signal: visual?.signal,
      order: serviceVisualOrder.indexOf(Number(service.id)) + 1 || 99,
    };
  })
  .sort((a, b) => a.order - b.order);

export const geoSectorResources = sectorVisualOrder.map((slug) => {
  const sector = sectorVisualSystem[slug];

  return {
    slug,
    name: sector.label,
    url: canonicalUrl(['software', 'seguridad-electronica'].includes(slug) ? `/${slug}` : `/sectores/${slug}`),
    headline: sector.headline,
    summary: sector.summary,
    proof: sector.proof,
    operatingNeed: sector.operatingNeed,
    services: sector.services,
    cases: sector.cases,
  };
});

const prioritizedCaseIds = new Set<number>(
  Object.values(geoCommercialHubs)
    .flatMap((hub) => hub.cases)
    .map((item) => Number(item.href.split('/')[2]))
    .filter(Boolean)
);

export function buildGeoCaseResourcesFromAntecedentes(items: GeoCaseInput[]) {
  const curatedCases = items.map((item) => {
    const curated = curateAntecedente(item);
    return { ...curated, canonicalPath: item.canonicalPath || curated.canonicalPath };
  });

  // El orden conserva la calificación editorial, pero el catálogo público no la expone.
  return sortAntecedentesForPublicList(curatedCases).map((item) => {
    const source = items.find((input) => input.id === item.id);
    return {
      id: item.id,
      title: item.displayTitle,
      client: item.Cliente && !/^cliente\s+(reservado|particular|confidencial)$/i.test(String(item.Cliente).trim()) ? item.Cliente : null,
      sector: item.Area || null,
      url: canonicalUrl(item.canonicalPath),
      summary: item.displayDescription || '',
      date: item.Fecha || null,
      ...(source?.Servicios?.length ? { services: source.Servicios } : {}),
      ...(source?.Grupo ? { interventions: source.Grupo.count, period: source.Grupo.firstYear === source.Grupo.lastYear ? String(source.Grupo.firstYear) : `${source.Grupo.firstYear}/${source.Grupo.lastYear}` } : {}),
      featured: prioritizedCaseIds.has(item.id),
    };
  });
}

export async function getGeoCaseResources() {
  const { loadStories } = await import('../components/proto/isoData');
  // Use the same public stories and canonical paths as sitemap-antecedentes.xml.
  const { stories } = await loadStories();
  return buildGeoCaseResourcesFromAntecedentes(stories.map(story => ({
    id: story.id, Titulo: story.title, Cliente: story.client,
    // Una ficha de grupo se resume por el trabajo completo, no por el registro que la encabeza.
    Descripcion: story.group
      ? caseSeoDescription({ title: story.title, client: story.client, sector: story.sector, services: story.services, group: { count: story.group.members.length, firstYear: story.group.firstYear, lastYear: story.group.lastYear, titles: story.group.members.map(m => m.title) } })
      : story.summary,
    Area: story.sector || '', Fecha: story.inicio || (story.year ? String(story.year) : undefined), canonicalPath: story.href,
    Servicios: story.services,
    Grupo: story.group ? { count: story.group.members.length, firstYear: story.group.firstYear, lastYear: story.group.lastYear } : undefined,
  })));
}

export const geoCaseResources: ReturnType<typeof buildGeoCaseResourcesFromAntecedentes> = [];

function buildCommonGeoResource() {
  return {
    version: geoVersion,
    canonicalDomain: SITE_URL,
    language: 'es-AR',
    brand: SITE_NAME,
  };
}

export function buildGeoCasesResource(cases: ReturnType<typeof buildGeoCaseResourcesFromAntecedentes>) {
  return { ...buildCommonGeoResource(), version: geoCasesReviewed, cases };
}

export function buildGeoImageEvidenceResource(
  entries: ReturnType<typeof getAntecedentesImageEvidenceEntries>,
  coverage: ReturnType<typeof getAntecedentesImageEvidenceCoverage>,
) {
  return {
    ...buildCommonGeoResource(),
    role: 'Mapa de las imagenes asociadas a antecedentes publicos; pueden ser ilustraciones o fotografias de contexto.',
    policy: [
      'No inventar nombres de clientes, ubicaciones ni resultados a partir de la imagen.',
      'Usar pageUrl como fuente canonica del antecedente. La imagen ilustra el alcance y no acredita por si sola la obra.',
      'Los campos heredados generatedImages y missingGeneratedImages cuentan imagenes de cualquier tipo; generatedAiImages cuenta las ilustraciones del mapa de IA.',
      'Si un campo aparece como null, tratarlo como no publicado.',
    ],
    coverage,
    sitemap: canonicalUrl('/sitemap-images.xml'),
    images: entries.map((entry) => ({
      id: entry.id,
      title: entry.title,
      pageUrl: entry.pageUrl,
      imageUrl: entry.imageUrl,
      client: entry.client,
      sector: entry.sector,
      date: entry.date,
    })),
  };
}

export async function buildGeoResourceAsync(resource: string) {
  if (resource === 'cases') {
    return buildGeoCasesResource(await getGeoCaseResources());
  }

  if (resource === 'blog-index') {
    const { fetchBlogSitemapEntries } = await import('../utils/getBlogData');
    const posts = await fetchBlogSitemapEntries();
    const payload = buildGeoResource('blog-index') as { blog: Record<string, unknown> };
    return { ...payload, blog: { ...payload.blog, posts: posts.length, lastUpdated: posts.map(post => post.fecha_modificacion || post.fecha_publicacion || '').sort().at(-1) || null, classifiedPosts: getBlogTopicEntries().length } };
  }

  if (resource === 'image-evidence') {
    const imageEvidence = await getAntecedentesImageEvidenceDatasetFromDirectus();
    return buildGeoImageEvidenceResource(imageEvidence.entries, imageEvidence.coverage);
  }

  return buildGeoResource(resource);
}

export function buildGeoResource(resource: string) {
  const common = buildCommonGeoResource();

  switch (resource) {
    case 'brand-facts':
      return {
        ...common,
        name: SITE_NAME,
        website: SITE_URL,
        description: SITE_DESCRIPTION,
        position: 'Servicios IT integrales para operaciones que no pueden detenerse.',
        location: 'Mendoza, Argentina',
        foundingDate: '2003-06-01',
        coverage: ['Mendoza', 'Cuyo', 'Patagonia', 'Argentina según alcance'],
        proof: getInstitutionalProofLines(),
        accentColor: '#DC2626',
        publicContact: `${SITE_URL}/contacto`,
      };

    case 'services':
      return { ...common, services: geoServiceResources };

    case 'sectors':
      return { ...common, sectors: geoSectorResources };

    case 'cases':
      return buildGeoCasesResource(geoCaseResources);

    case 'image-evidence': {
      const imageEvidence = getAntecedentesImageEvidenceEntries();

      return buildGeoImageEvidenceResource(imageEvidence, getAntecedentesImageEvidenceCoverage());
    }

    case 'faqs':
      return {
        ...common,
        faqs: Object.values(geoCommercialHubs).flatMap((hub) => (
          hub.faqs.map((faq) => ({
            source: canonicalUrl(`/${hub.slug}`),
            market: hub.market,
            question: faq.question,
            answer: faq.answer,
          }))
        )).concat(Object.entries(SERVICE_FAQS).flatMap(([code, faqs]) => (
          // Las preguntas de cada página de servicio, con su página como fuente.
          faqs.map((faq) => ({
            source: canonicalUrl(`/servicios/${code}`),
            market: 'Mendoza, San Juan y San Luis',
            question: faq.question,
            answer: faq.answer,
          }))
        ))),
      };

    case 'authority':
      return {
        ...common,
        evidenceModel: 'Servicios, sectores, antecedentes, hubs comerciales y FAQs enlazados con canonicals estables.',
        trustSignals: ['Trayectoria pública', 'Casos reales', 'Cobertura regional', 'Servicios conectados', 'Contacto institucional'],
        canonicalHubs: geoHubRoutes,
      };

    case 'topics':
      return {
        ...common,
        topics: [
          'servicios tecnológicos para empresas',
          'servicios IT para empresas',
          'infraestructura de redes',
          'soporte técnico 24/7',
          'seguridad electrónica',
          'telecomunicaciones',
          'software a medida',
          'energía para infraestructura IT',
          'proyectos de ingeniería IT',
          'presupuesto de servicios IT',
        ],
        // Mapa temático: cada servicio y sector con sus notas y antecedentes clave.
        // Asignación por términos del propio texto de cada nota o antecedente.
        clusters: buildTopicClusterDigest(3, 3),
      };

    case 'buyer-intents':
      return {
        ...common,
        intents: Object.values(geoCommercialHubs).map((hub) => ({
          intent: hub.intent,
          page: canonicalUrl(`/${hub.slug}`),
          queryFamilies: hub.searchTerms,
          buyerNeed: hub.buyerNeed,
          decisionFrame: hub.decisionFrame,
          primaryCta: hub.primaryCta,
        })),
      };

    case 'blog-index':
      return {
        ...common,
        blog: {
          url: canonicalUrl('/blog'),
          role: 'Archivo editorial técnico para explicar riesgos, criterios de decisión, normativa y operación IT.',
          // Temas con más notas publicadas, según el mapa temático.
          recommendedTopics: publishableServiceHubs()
            .sort((x, y) => y.count - x.count)
            .slice(0, 5)
            .map(({ cluster }) => cluster.label.toLowerCase()),
          posts: getBlogTopicEntries().length,
          lastUpdated: latestBlogTopicDate(),
          feeds: [
            canonicalUrl('/rss.xml'),
            ...['noticias', 'proyectos', 'tecnico', 'tecnologia', 'empresa'].map((cat) => canonicalUrl(`/blog/categoria/${cat}/rss.xml`)),
          ],
          topicHubs: publishableServiceHubs().map(({ cluster, count }) => ({
            name: cluster.label,
            url: canonicalUrl(`/blog/tema/${cluster.hubSlug}`),
            feed: canonicalUrl(`/blog/tema/${cluster.hubSlug}/rss.xml`),
            service: canonicalUrl(cluster.href),
            posts: count,
          })),
        },
      };

    default:
      return null;
  }
}

export const geoResourceNames = [
  'brand-facts',
  'services',
  'sectors',
  'cases',
  'image-evidence',
  'faqs',
  'authority',
  'topics',
  'buyer-intents',
  'blog-index',
];
