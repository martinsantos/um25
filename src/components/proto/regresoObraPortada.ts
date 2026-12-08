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
    // Esta entrada recupera la posición del enlace, incluso si Inicio tiene un ancla.
    history.scrollRestoration = 'manual';
    state.regresoObra = {
      grupo: enlace.dataset.regresoObra, id: enlace.id, href: enlace.getAttribute('href'),
      top: enlace.getBoundingClientRect().top, ancho: innerWidth,
    };
  } else if (state.regresoObra) {
    delete state.regresoObra;
  } else {
    return;
  }
  history.replaceState(state, '');
  salida = null;
});

function abrirIntervencion(enlace: HTMLAnchorElement) {
  for (let fold = enlace.closest('details'); fold; fold = fold.parentElement?.closest('details') ?? null) {
    fold.open = true;
  }
}

function enfocarDestino(enlace: HTMLAnchorElement) {
  abrirIntervencion(enlace);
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

// Abrir la lista antes de que el navegador recupere su posición al usar Atrás.
// Un segundo ajuste de scroll en pageshow mueve el enlace bajo el puntero.
function recuperarIntervencion() {
  const guardado = history.state?.regresoObra;
  if (!guardado) return false;
  const enlaces = [...document.querySelectorAll<HTMLAnchorElement>('a[data-regreso-obra]')]
    .filter(link => link.dataset.regresoObra === guardado.grupo);
  const enlace = enlaces.find(link => guardado.id && link.id === guardado.id)
    || (enlaces.length === 1 ? enlaces[0] : enlaces.find(link => link.getAttribute('href') === guardado.href));
  if (!enlace) return false;
  abrirIntervencion(enlace);
  if (!enlace.getClientRects().length) return false;
  enlace.focus({ preventScroll: true });
  if (Number.isFinite(guardado.top) && guardado.ancho === innerWidth) {
    const rect = enlace.getBoundingClientRect();
    const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const footer = document.querySelector<HTMLElement>('.um-tabbar')?.offsetHeight || 0;
    const top = Math.max(header, Math.min(guardado.top, innerHeight - footer - rect.height));
    window.scrollBy({ top: rect.top - top, behavior: 'instant' });
  }
  return true;
}

const navegacion = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
const regresoRestaurado = navegacion?.type === 'back_forward' && recuperarIntervencion();

window.addEventListener('pageshow', (event) => {
  if (history.state?.regresoObra) history.scrollRestoration = 'auto';
  const destino = marcarDestino();
  if (event.persisted && recuperarIntervencion()) return;
  if (!regresoRestaurado && destino) enfocarDestino(destino);
});

window.addEventListener('hashchange', () => {
  const enlace = marcarDestino();
  if (enlace) enfocarDestino(enlace);
});
