const storageKey = 'umsa-contact-draft-v1';
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Draft = { context: string; until: number; optionalOpen: boolean; changes: Record<string, string | boolean> };

export function contactDraftContext(href: string, origin: string, subject: string) {
  const url = new URL(href);
  url.searchParams.delete('accion');
  url.searchParams.delete('tituloOrigen');
  url.searchParams.sort();
  return JSON.stringify([url.pathname, url.search, origin, subject]);
}

function initialValue(control: Control) {
  if (control instanceof HTMLSelectElement) {
    return ([...control.options].find(option => option.defaultSelected) || control.options[0])?.value || '';
  }
  if (control instanceof HTMLInputElement && control.type === 'checkbox') return control.defaultChecked;
  return control.defaultValue;
}

function currentValue(control: Control) {
  return control instanceof HTMLInputElement && control.type === 'checkbox' ? control.checked : control.value;
}

// Save only on a deliberate same-tab visit to the referenced work or service.
export function installContactDraft(root: HTMLElement, form: HTMLFormElement, more: HTMLDetailsElement) {
  const back = root.querySelector('.ctf__context-links');
  const context = contactDraftContext(location.href, root.dataset.originPath || '', root.dataset.subject || '');
  const controls = [...form.querySelectorAll<Control>('.ctf__fields input[id], .ctf__fields textarea[id], .ctf__fields select[id]')];

  const read = (): Draft | undefined => {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return;
    const draft = JSON.parse(raw) as Draft | null;
    if (!draft || !(draft.until > Date.now()) || typeof draft.changes !== 'object' || !draft.changes) {
      sessionStorage.removeItem(storageKey);
      return;
    }
    return draft.context === context ? draft : undefined;
  };

  back?.addEventListener('click', event => {
    if (!(event instanceof MouseEvent) || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest('a');
    if (!link || link.origin !== location.origin || (link.target && link.target !== '_self') || form.hidden) return;
    const changes: Draft['changes'] = {};
    for (const control of controls) {
      const value = currentValue(control);
      if (value !== initialValue(control)) changes[control.id] = value;
    }
    try {
      if (Object.keys(changes).length) {
        const draft: Draft = { context, changes, optionalOpen: more.open, until: Date.now() + 30 * 60_000 };
        sessionStorage.setItem(storageKey, JSON.stringify(draft));
      } else if (read()) sessionStorage.removeItem(storageKey);
    } catch { /* Navigation also works with browser storage disabled. */ }
  });

  return () => {
    try {
      const draft = read();
      if (!draft) return;
      sessionStorage.removeItem(storageKey);
      if (form.hidden) return;
      for (const control of controls) {
        const value = draft.changes[control.id];
        if (value === undefined || initialValue(control) !== currentValue(control)) continue;
        if (typeof value === 'boolean' && control instanceof HTMLInputElement && control.type === 'checkbox') control.checked = value;
        else if (typeof value === 'string') control.value = value;
      }
      more.open = draft.optionalOpen;
    } catch { /* A missing or unreadable draft leaves the form usable. */ }
  };
}
