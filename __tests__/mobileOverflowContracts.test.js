const fs = require('fs');
const path = require('path');

function source(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
}

function block(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\s*\\}`, 'm'));
  return match?.[1] || '';
}

describe('mobile overflow production contracts', () => {
  test('global buttons can shrink inside one-column mobile layouts', () => {
    const css = source('src/styles/v4.css');

    expect(block(css, '.um-btn-primary')).toContain('box-sizing: border-box');
    expect(block(css, '.um-btn-primary')).toContain('max-width: 100%');
    expect(block(css, '.um-btn-secondary')).toContain('box-sizing: border-box');
    expect(block(css, '.um-btn-secondary')).toContain('max-width: 100%');
  });

  test('blog index mobile proofline does not use max-content tracks', () => {
    // Rediseño 2026-09: la proofline del índice se eliminó; se exige lo mismo a las
    // grillas actuales (índice, categoría y destacado): sin pistas max-content y
    // con columnas minmax(0, …) que permiten encoger en móvil.
    const index = source('src/pages/blog/index.astro');
    const category = source('src/pages/blog/categoria/[cat].astro');
    const hero = source('src/components/blog/BlogHero.astro');

    for (const css of [index, category, hero]) {
      expect(css).not.toContain('max-content');
    }
    expect(index).toContain('.bx-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }');
    expect(category).toContain('.bx-grid { grid-template-columns: minmax(0, 1fr); gap: var(--um-e7); }');
    expect(hero).toContain('.bfeat { grid-template-columns: minmax(0, 1fr); }');
  });

  test('services mobile proofline permits long evidence text to wrap', () => {
    const css = source('src/pages/servicios/index.astro');

    expect(css).toContain('class="services-demo"');
    expect(css).toMatch(/\.services-demo-row\s*\{[\s\S]*grid-template-columns:\s*minmax\(0,\s*1\.02fr\) minmax\(0,\s*1fr\);/);
    expect(css).toMatch(/@media \(max-width:\s*980px\)\s*\{[\s\S]*\.services-demo-row,[\s\S]*\.services-demo-row:nth-child\(even\)\s*\{[\s\S]*grid-template-columns:\s*1fr;/);
    // Rediseño 2026-09: miniatura móvil 84px/24vw (antes 92px/27vw); la columna de
    // texto sigue siendo minmax(0, 1fr) y la miniatura queda acotada por vw.
    const mobileRow = css.match(/@media \(max-width:\s*640px\)\s*\{[\s\S]*?\.services-demo-row,\s*\.services-demo-row:nth-child\(even\)\s*\{[^}]*grid-template-columns:\s*minmax\((\d+)px,\s*(\d+)vw\) minmax\(0,\s*1fr\);/);
    expect(mobileRow).not.toBeNull();
    expect(Number(mobileRow[2])).toBeLessThanOrEqual(30);
    expect(css).toMatch(/@media \(max-width:\s*640px\)\s*\{[\s\S]*\.services-demo-body > p\s*\{[\s\S]*display:\s*none;/);
    expect(css).toMatch(/@media \(max-width:\s*640px\)\s*\{[\s\S]*\.services-demo-body ul\s*\{[\s\S]*display:\s*none;/);
    expect(css).toMatch(/@media \(max-width:\s*980px\)\s*\{[\s\S]*\.services-demo-body ul\s*\{[\s\S]*grid-template-columns:\s*1fr;/);
    expect(css).not.toContain('grid-template-columns: minmax(96px, max-content) minmax(0, 1fr)');
    expect(css).toMatch(/\.services-demo-body h2\s*\{[\s\S]*overflow-wrap:\s*normal;/);
  });

  test('article and contact mobile headings use container-relative sizing', () => {
    // Rediseño 2026-09: el título de artículo usa un tamaño relativo al ancho en
    // móvil para que ninguna palabra desborde a 320 px. Rediseño 2026-10-29: el H1
    // de /contacto ya no define tamaño ni peso propios; lo gobierna el contrato
    // global de v4.css (52 px en escritorio, 36 px bajo 640 px), igual que el hero
    // del resto del sitio.
    const article = source('src/pages/blog/[slug].astro');
    const contact = source('src/pages/contacto.astro');
    const v4 = source('src/styles/v4.css');

    // Sistema visual 12/2026: el título usa el rol Título (40 / 32 px) y parte palabras largas en celular.
    expect(article).toMatch(/\.bp-title \{[^}]*font-size: var\(--um-t-titulo\) !important;/);
    expect(article).toMatch(/@media \(max-width: 680px\) \{[\s\S]*?\.bp-head \.bp-title \{[^}]*overflow-wrap: anywhere !important;/);
    expect(contact).not.toMatch(/\.ctc-intro h1 \{[^}]*font-size/);
    expect(contact).not.toMatch(/\.ctc-intro h1 \{[^}]*font-weight/);
    // Sistema visual 12/2026: el tamaño de celular viene de las variables de rol (Impacto 44 px),
    // no de una regla propia; en teléfonos sólo queda el corte de línea.
    expect(v4).toMatch(/body main :where\(h1,[^{]*\{[^}]*font-size: var\(--um-world-h1\) !important;/);
    expect(v4).toMatch(/--um-world-h1: var\(--um-t-impacto\);/);
    expect(source('src/styles/um-type.css')).toMatch(/--um-t-impacto: 2\.75rem;/);
    expect(contact).toMatch(/@media \(max-width: 960px\) \{[\s\S]*?\.ctc-hero__grid \{ grid-template-columns: minmax\(0, 1fr\);/);
  });

  test('blog singles without table-of-contents headings use the full editorial column', () => {
    const article = source('src/pages/blog/[slug].astro');
    const toc = source('src/components/blog/BlogTOC.astro');

    // Rediseño 2026-09: layout .bp-layout; sin índice (menos de 2 títulos) la
    // columna lateral desaparece y el texto usa la medida editorial completa.
    expect(article).toContain("!hasArticleTOC && 'bp-layout--single'");
    expect(toc).toContain('{items.length > 1 && (');
    expect(article).toMatch(/\.bp-layout--single \{ grid-template-columns: minmax\(0, var\(--um-medida\)\); \}/);
    expect(article).toMatch(/\.bp-layout--single \.bp-aside \{ display: none; \}/);
  });

});
