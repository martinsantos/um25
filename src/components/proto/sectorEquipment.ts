import type { Story } from './isoData';
import type { ParteKey } from './despiece';
import { caseEquipmentFor, illustratesCaseEquipment } from './casePresentation';

export interface SectorEquipment {
  id: string;
  key: ParteKey;
  code: string;
  label: string;
  illustrated: boolean;
  works: Story[];
}

/** A shared drawing can represent unrelated systems. Use the name recorded for the work. */
export function sectorEquipment(works: Story[]) {
  const groups = new Map<string, SectorEquipment>();
  for (const work of works) {
    const scope = caseEquipmentFor(work);
    const counted = new Set<string>();
    for (const part of scope.partes) {
      const label = part.label.trim();
      const id = [part.code, part.key, label.normalize('NFC').toLowerCase().replace(/\s+/g, '-')].join('-');
      if (counted.has(id)) continue;
      counted.add(id);
      let group = groups.get(id);
      if (!group) {
        group = { id, key: part.key, code: part.code, label, illustrated: true, works: [] };
        groups.set(id, group);
      }
      group.illustrated &&= illustratesCaseEquipment(work.id, scope);
      group.works.push(work);
    }
  }
  return [...groups.values()].sort((a, b) => b.works.length - a.works.length || a.label.localeCompare(b.label, 'es'));
}

export function sectorEquipmentOrigin(slug: string, piece: string) {
  return new URLSearchParams({ desde: 'equipos-sector', sector: slug, pieza: piece });
}
