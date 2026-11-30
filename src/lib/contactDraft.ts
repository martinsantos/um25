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

  function readDrafts(): Draft[] {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return [];
    let saved: unknown;
    try {
      saved = JSON.parse(raw);
    } catch {
      sessionStorage.removeItem(storageKey);
      return [];
    }
    // Earlier releases stored a single draft under the same key.
    const records = Array.isArray(saved) ? saved : [saved];
    const drafts = records.filter((draft): draft is Draft =>
      draft && typeof draft.context === 'string' && draft.until > Date.now()
      && draft.changes && typeof draft.changes === 'object'
    );
    if (drafts.length !== records.length) writeDrafts(drafts);
    return drafts;
  }

  function writeDrafts(drafts: Draft[]) {
    if (drafts.length) sessionStorage.setItem(storageKey, JSON.stringify(drafts));
    else sessionStorage.removeItem(storageKey);
  }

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
      const drafts = readDrafts().filter(draft => draft.context !== context);
      if (Object.keys(changes).length) {
        drafts.push({ context, changes, optionalOpen: more.open, until: Date.now() + 30 * 60_000 });
      }
      writeDrafts(drafts);
    } catch { /* Navigation also works with browser storage disabled. */ }
  });

  return () => {
    try {
      const drafts = readDrafts();
      const draft = drafts.find(item => item.context === context);
      if (!draft) return;
      writeDrafts(drafts.filter(item => item.context !== context));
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
