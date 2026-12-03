import { AppWindow, Workflow, ChartNoAxesCombined, ClipboardList, Layers, ListChecks } from 'lucide-astro';
import outlet from '../assets/redes-opticas/yaguar-toma-360.webp?url';
import opticalPanel from '../assets/provision-parts/odf.webp?url';
import antenna from '../assets/signal-routes/radio-entrada-720.webp?url';
import camera from '../assets/provision-parts/camara-exterior.webp?url';
import reader from '../assets/access-3104/lector.webp?url';
import intrusion from '../assets/provision-parts/sensor-pir.webp?url';
import telephone from '../assets/provision-parts/phone-ip.webp?url';
import radioLink from '../assets/signal-routes/nucete-640.webp?url';
import twoWayRadio from '../assets/provision-parts/radio-portatil.webp?url';
import detection from '../assets/signal-routes/esmeralda-detector-540.webp?url';
import callPoint from '../assets/provision-parts/pulsador.webp?url';
import firePanel from '../assets/provision-parts/central-incendio.webp?url';
import electricalPanel from '../assets/equipment-demos/tableros-540.webp?url';
import ups from '../assets/provision-parts/ups.webp?url';
import thermalCamera from '../assets/provision-parts/termografia-tablero.webp?url';
import incident from '../assets/support-demos/support-diagnostics-traza.webp?url';
import inspection from '../assets/support-demos/revision-rack.webp?url';
import recovery from '../assets/equipment-demos/backup-traza.webp?url';

type ServiceChoice = { title: string; description: string; photo?: string; icon?: typeof AppWindow } & ({ group: string } | { scene: 'flujo' });

export const serviceDecisionGuide: Record<number, ServiceChoice[]> = {
  101: [
    { title: 'Cableado estructurado', photo: outlet, group: 'Cableado y certificación', description: 'Conectamos puestos, cámaras y puntos Wi-Fi a la red del edificio.' },
    { title: 'Fibra óptica', photo: opticalPanel, group: 'Fibra óptica', description: 'Unimos racks o edificios con fibra y medimos los enlaces.' },
    { title: 'Radioenlace punto a punto', photo: antenna, group: 'Radioenlaces Punto a Punto', description: 'Donde el cable no llega, evaluamos la línea de vista entre los dos sitios.' },
  ],
  102: [
    { title: 'Videovigilancia IP', photo: camera, group: 'Videovigilancia IP', description: 'Observá un acceso y recuperá la grabación de un incidente.' },
    { title: 'Control de acceso', photo: reader, group: 'Control de Acceso Biométrico', description: 'Definí quién puede ingresar a cada área y consultá el registro de accesos.' },
    { title: 'Detección de intrusión', photo: intrusion, group: 'Detección de Intrusos PIR', description: 'Un sensor detecta movimiento en un sector protegido y activa el aviso.' },
  ],
  103: [
    { title: 'Telefonía IP', photo: telephone, group: 'Telefonía IP', description: 'Conectamos los internos de las oficinas o migramos la central existente.' },
    { title: 'Enlaces entre sedes', photo: radioLink, scene: 'flujo', description: 'Relevamos los extremos y el recorrido que deben cubrir los datos.' },
    { title: 'Radiocomunicación', photo: twoWayRadio, group: 'Radiotroncalizado Digital', description: 'Radios de campo y puestos de despacho para coordinar al personal.' },
  ],
  104: [
    { title: 'Aplicaciones a medida', icon: AppWindow, group: 'Aplicaciones a medida', description: 'Llevamos un proceso que hoy usa planillas a una aplicación web o móvil.' },
    { title: 'Integración y automatización', icon: Workflow, group: 'Integración y automatización', description: 'Conectamos aplicaciones y ERP para que los datos pasen de un sistema al otro.' },
    { title: 'Tableros e indicadores', icon: ChartNoAxesCombined, group: 'Business Intelligence', description: 'Modelamos los datos para que tu equipo pueda seguir los indicadores que usa para decidir.' },
  ],
  105: [
    { title: 'Mesa de ayuda', group: 'Atención y gestión de incidentes', photo: incident, description: 'Registramos la falla y seguimos el incidente hasta su cierre.' },
    { title: 'Monitoreo y mantenimiento', group: 'Mantenimiento y monitoreo', photo: inspection, description: 'Definimos qué vigilar y cuándo revisar los equipos críticos.' },
    { title: 'Backup y recuperación', group: 'Backup y Recuperación', photo: recovery, description: 'Probamos que los archivos se puedan recuperar desde la copia.' },
  ],
  106: [
    { title: 'Auditoría y evaluación de riesgos', icon: ClipboardList, group: 'Diagnóstico y evaluación', description: 'Relevamos lo instalado y entregamos un informe con los riesgos y las prioridades.' },
    { title: 'Arquitectura y planificación', icon: Layers, group: 'Planificación y arquitectura', description: 'Una hoja de ruta ordena las inversiones y las etapas de renovación o migración.' },
    { title: 'Cumplimiento normativo', icon: ListChecks, group: 'Cumplimiento Normativo', description: 'Contrastamos los requisitos con la instalación y documentamos un plan para corregir las brechas.' },
  ],
  107: [
    { title: 'Detección según el ambiente', photo: detection, group: 'Detectores según el ambiente', description: 'Elegimos el tipo de detector y su ubicación según el uso y el riesgo de cada ambiente.' },
    { title: 'Aviso de alarma', photo: callPoint, group: 'Activación manual y aviso de alarma', description: 'El pulsador permite dar aviso. Sirenas y balizas comunican la alarma en los sectores previstos.' },
    { title: 'Integración y supervisión', photo: firePanel, group: 'Central, control y supervisión', description: 'La central identifica la zona en alarma y coordina el aviso al puesto de monitoreo.' },
  ],
  108: [
    { title: 'Distribución y puesta a tierra', photo: electricalPanel, group: 'Distribución y puesta a tierra', description: 'Dimensionamos circuitos y tableros según la carga y verificamos la puesta a tierra.' },
    { title: 'Respaldo de energía', photo: ups, group: 'Respaldo de energía', description: 'La UPS sostiene la carga durante un corte. Calculamos la autonomía según el consumo.' },
    { title: 'Medición y calidad de energía', photo: thermalCamera, group: 'Medición y calidad de energía', description: 'Medimos la calidad de energía y usamos termografía para localizar puntos calientes.' },
  ],
};
