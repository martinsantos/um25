import data from '../src/data/propuesta/curaduria.json';
import { clientFingerprint } from '../src/data/propuesta/curaduria';

describe('sector de la curaduría', () => {
  test('«Cliente Confidencial» reúne clientes distintos y no hereda un sector dominante', () => {
    const reserved = clientFingerprint('Cliente Confidencial');
    const entries = Object.values(data.fichas as Record<string, { c: string; s?: string }>);
    const withSector = entries.filter((entry) => entry.c === reserved && entry.s);
    // Conservan el sector que ya traían del CMS (24 en constructoras) y los que su título nombra.
    // Antes de la corrección, la herencia del «cliente» dominante sumaba 86 más a constructoras.
    expect(withSector.length).toBeLessThanOrEqual(50);
    expect(withSector.filter((entry) => entry.s === 'constructoras').length).toBeLessThanOrEqual(30);
  });
});
