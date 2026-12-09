#!/usr/bin/env node
/**
 * Genera imágenes realistas para fichas de obra con la Image API de OpenAI.
 *
 * Uso:
 *   OPENAI_API_KEY=... node scripts/antecedentes_images/openai-tanda.mjs <briefs.json> <salida/> [--solo 3104]
 *
 * briefs.json: [{ "id": 3104, "scene": "descripción en inglés de la escena" }]
 * Escribe <salida>/<id>.png y <salida>/registro.json con modelo, prompt y sha256 de cada imagen.
 * La clave nunca se escribe en disco ni en el registro.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

const [briefsPath, outDir, ...rest] = process.argv.slice(2);
if (!briefsPath || !outDir) throw Error('Uso: openai-tanda.mjs <briefs.json> <salida/> [--solo ID]');
const key = process.env.OPENAI_API_KEY?.trim();
if (!key?.startsWith('sk-')) throw Error('Falta OPENAI_API_KEY.');
const only = rest.includes('--solo') ? Number(rest[rest.indexOf('--solo') + 1]) : undefined;
const model = process.env.UMSA_IMAGE_MODEL || 'gpt-image-2';
const safe = (v) => String(v ?? '').replace(/sk-[\w-]{8,}/g, '[clave]');

// Misma regla que las tandas revisadas el 4/11 (scripts/antecedentes_images/reviews/20261104.json).
const PREAMBLE = [
  'Create a premium editorial photograph for a technology infrastructure company website in Mendoza, Argentina.',
  'This is a generic illustrative scene, not evidence of any actual client project.',
  'Photographic realism, physically plausible equipment, natural materials, restrained charcoal, neutral white and subtle red accents where appropriate.',
  'Landscape composition, all important objects inside the central 80 percent of image height so a 16:9 crop is safe.',
  'Distinctive professional photography, believable scale, no collage, no title, no watermark, no logos, no readable labels, no invented brand, no recognizable faces.',
  'No gratuitous coiled cables, no clipboard, no cartoon dashboards, no decorative digital overlays.',
].join(' ');

const briefs = JSON.parse(await readFile(briefsPath, 'utf8')).filter((b) => !only || b.id === only);
await mkdir(outDir, { recursive: true });
const logPath = path.join(outDir, 'registro.json');
const log = JSON.parse(await readFile(logPath, 'utf8').catch(() => '{}'));

for (const brief of briefs) {
  const prompt = `${PREAMBLE} ${brief.scene}`;
  const started = Date.now();
  process.stdout.write(`UM-${brief.id}: generando… `);
  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, size: '1536x1024', quality: 'high', n: 1 }),
    signal: AbortSignal.timeout(240000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.log(`error HTTP ${response.status}: ${safe(body.error?.message)}`);
    log[brief.id] = { error: response.status, message: safe(body.error?.message), model, prompt };
    await writeFile(logPath, JSON.stringify(log, null, 2));
    continue;
  }
  const b64 = body.data?.[0]?.b64_json;
  if (!b64) { console.log('sin imagen en la respuesta'); continue; }
  const png = Buffer.from(b64, 'base64');
  const file = path.join(outDir, `${brief.id}.png`);
  await writeFile(file, png);
  log[brief.id] = {
    model, quality: 'high', size: '1536x1024', prompt, file: path.basename(file),
    sha256: createHash('sha256').update(png).digest('hex'), seconds: Math.round((Date.now() - started) / 1000),
    created: new Date().toISOString(), usage: body.usage,
  };
  await writeFile(logPath, JSON.stringify(log, null, 2));
  console.log(`listo en ${log[brief.id].seconds} s`);
}
