import { BUSINESS_ADDRESS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../config/seo';
import { FOUNDING_DATE } from '../config/publicFacts';
import { NAV_SERVICES, NAV_SECTORS } from '../data/navigation';
import { SERVICE_FAQS } from '../data/serviceFaqs';

/** One organization identity and canonical route graph for all public templates. */
export function publicStructuredData(path: string, title: string, description: string, lang = 'es') {
  const url = new URL(path, SITE_URL).href;
  const organizationId = SITE_URL + '/#organization';
  const english = lang === 'en';
  const parts = path.split('/').filter(Boolean);
  const service = parts[0] === 'servicios' ? NAV_SERVICES.find(item => item.code === parts[1]) : undefined;
  const sector = parts[0] === 'sectores' ? NAV_SECTORS.find(item => item.slug === parts[1]) : undefined;
  const labels: Record<string, string> = { servicios: 'Servicios', sectores: 'Sectores', antecedentes: 'Antecedentes', nosotros: 'Nosotros', contacto: 'Contacto', privacidad: 'Privacidad', terminos: 'Términos', documentacion: 'Documentación técnica', services: 'Services', about: 'About', contact: 'Contact' };
  const organization = {
    '@type': 'Organization', '@id': organizationId, name: SITE_NAME,
    legalName: 'ULTIMA MILLA S.A.', url: SITE_URL, foundingDate: FOUNDING_DATE,
    description: SITE_DESCRIPTION, logo: SITE_URL + '/images/um-logo.png',
    address: { '@type': 'PostalAddress', ...BUSINESS_ADDRESS },
    email: 'contacto@ultimamilla.com.ar',
    areaServed: ['Mendoza', 'San Juan', 'San Luis', 'Patagonia', 'Argentina'],
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: 'contacto@ultimamilla.com.ar', url: SITE_URL + (english ? '/en/contact' : '/contacto'), availableLanguage: ['es', 'en'] },
    sameAs: ['https://www.linkedin.com/company/ultimamilla', 'https://x.com/ultimamilla'],
  };
  // La sede física: mismos datos que declara la plantilla anterior (sin teléfono publicado).
  const office = {
    '@type': 'LocalBusiness', '@id': SITE_URL + '/#sede-mendoza', name: SITE_NAME + ' · Sede Mendoza',
    url: SITE_URL, image: SITE_URL + '/images/um-logo.png', parentOrganization: { '@id': organizationId },
    email: 'contacto@ultimamilla.com.ar', address: { '@type': 'PostalAddress', ...BUSINESS_ADDRESS },
    geo: { '@type': 'GeoCoordinates', latitude: -32.8908, longitude: -68.8272 },
    areaServed: ['Mendoza', 'San Juan', 'San Luis', 'Neuquén', 'Patagonia'],
    openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
  };
  const graph: Record<string, unknown>[] = [organization, office,
    { '@type': 'WebSite', '@id': SITE_URL + '/#website', url: SITE_URL, name: SITE_NAME, publisher: { '@id': organizationId }, inLanguage: ['es-AR', 'en'] },
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: english ? 'en' : 'es-AR', publisher: { '@id': organizationId }, isPartOf: { '@id': SITE_URL + '/#website' }, ...(service ? { mainEntity: { '@id': url + '#service' } } : {}) },
  ];
  if (service) graph.push({ '@type': 'Service', '@id': url + '#service', url, name: service.name, serviceType: service.name, description, provider: { '@id': organizationId }, areaServed: organization.areaServed });
  // Las mismas preguntas y respuestas que se leen en la página del servicio.
  const faqs = service && parts.length === 2 ? SERVICE_FAQS[service.code] : undefined;
  if (faqs?.length) graph.push({ '@type': 'FAQPage', '@id': url + '#preguntas', inLanguage: 'es-AR', isPartOf: { '@id': url + '#webpage' }, mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) });
  const home = english ? '/en' : '/';
  if (path !== home && path !== home + '/') {
    const crumbs = [{ name: english ? 'Home' : 'Inicio', path: home }];
    const section = english ? parts[1] : parts[0];
    if (!english && parts.length > 1 && labels[section]) crumbs.push({ name: labels[section], path: '/' + section });
    crumbs.push({ name: service?.name || sector?.name || (parts.length > (english ? 2 : 1) ? title : labels[section] || title), path });
    graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: crumbs.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: new URL(item.path, SITE_URL).href })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
