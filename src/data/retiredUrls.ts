/**
 * Direcciones retiradas que Google todavía rastrea (Search Console, 404 al 11/12/2026).
 * Responden 410 para que salgan del índice; no se redirigen porque no tienen equivalente real.
 *
 * - Fichas 3001–3063, 3089 y 3092: catálogo de muestra retirado en septiembre de 2026
 *   (clientes y obras inventados). Ninguna existe en el archivo real, que empieza en la 3064.
 * - Fichas 10743, 10783 y 10847: sitio anterior; sin registro en el archivo actual.
 * - Notas del Blog y /piloto: contenido de muestra de prototipos anteriores.
 *
 * Una ficha real con el mismo número siempre gana: la regla sólo se aplica cuando el archivo no la tiene.
 */
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const RETIRED_CASE_IDS: ReadonlySet<number> = new Set([...range(3001, 3063), 3089, 3092, 10743, 10783, 10847]);

export const RETIRED_PATHS: ReadonlySet<string> = new Set([
  '/blog/wifi-7-entornos-criticos',
  '/blog/edge-computing-faena-minera',
  '/blog/nextcloud-2026-apuesta',
  '/blog/zfs-produccion-snapshots',
  '/blog/ipv6-redes-industriales',
  '/blog/fibra-optica-om5-datacenter',
  '/blog/aeropuerto-mendoza-red-wifi-6-proyecto',
  '/piloto',
]);
