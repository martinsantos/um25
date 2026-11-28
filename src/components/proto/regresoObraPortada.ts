// Each browser history entry remembers its own project link, including which
// installation was chosen on cards that link to more than one project.
let salida: HTMLAnchorElement | null = null;

document.addEventListener('click', (event) => {
  if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  salida = event.target instanceof Element ? event.target.closest('a[data-regreso-obra]') : null;
});

window.addEventListener('pagehide', () => {
  const foco = document.activeElement;
  const enlace = salida || (foco instanceof HTMLAnchorElement && foco.hasAttribute('data-regreso-obra') ? foco : null);
  const state = { ...history.state };
  if (enlace) {
    state.regresoObra = { grupo: enlace.dataset.regresoObra, id: enlace.id, href: enlace.getAttribute('href') };
  } else if (state.regresoObra) {
    delete state.regresoObra;
  } else {
    return;
  }
  history.replaceState(state, '');
  salida = null;
});

function enfocarRegreso(enlace: HTMLAnchorElement) {
  const fold = enlace.closest<HTMLDetailsElement>('details[data-obras-plegadas]');
  if (fold) fold.open = true;
  if (!enlace.getClientRects().length) return;
  enlace.focus({ preventScroll: true });
  requestAnimationFrame(() => {
    if (document.activeElement !== enlace) return;
    const rect = enlace.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const bottom = innerHeight - (document.querySelector<HTMLElement>('.um-tabbar')?.offsetHeight || 0);
    const offset = rect.top < top ? rect.top - top - 8 : rect.bottom > bottom ? rect.bottom - bottom + 8 : 0;
    if (offset) window.scrollBy({ top: offset, behavior: 'instant' });
  });
}

function marcarDestino() {
  document.querySelector('[data-destino-de-regreso]')?.removeAttribute('data-destino-de-regreso');
  const target = location.hash.slice(1);
  if (!target) return;
  const enlace = [...document.querySelectorAll<HTMLAnchorElement>('[data-obra-destino]')]
    .find(link => link.dataset.obraDestino === target);
  enlace?.setAttribute('data-destino-de-regreso', '');
  return enlace;
}

window.addEventListener('pageshow', (event) => {
  const destino = marcarDestino();
  const guardado = history.state?.regresoObra;
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const volver = guardado && (event.persisted || navigation?.type === 'back_forward');
  const enlaces = volver ? [...document.querySelectorAll<HTMLAnchorElement>('a[data-regreso-obra]')]
    .filter(link => link.dataset.regresoObra === guardado.grupo) : [];
  // Los enlaces a contacto agregan contexto a su URL al momento de navegar.
  const anterior = enlaces.find(link => guardado.id && link.id === guardado.id)
    || (enlaces.length === 1 ? enlaces[0] : enlaces.find(link => link.getAttribute('href') === guardado.href));
  const enlace = anterior || destino;
  if (enlace) enfocarRegreso(enlace);
});

window.addEventListener('hashchange', () => {
  const enlace = marcarDestino();
  if (enlace) enfocarRegreso(enlace);
});
