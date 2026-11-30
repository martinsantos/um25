import { contactDraftContext, installContactDraft } from '../src/lib/contactDraft';

function openForm(path: string) {
  window.history.replaceState(null, '', path);
  document.body.innerHTML = `
    <section data-subject="Consulta">
      <nav class="ctf__context-links"><a href="#ficha">Volver</a></nav>
      <form><fieldset class="ctf__fields">
        <textarea id="message"></textarea>
        <details><input id="support" type="checkbox" checked></details>
      </fieldset><input id="proof" value="original"></form>
    </section>`;
  const root = document.querySelector('section')!;
  const more = root.querySelector('details')!;
  const resume = installContactDraft(root, root.querySelector('form')!, more);
  const message = root.querySelector('textarea')!;
  const support = root.querySelector<HTMLInputElement>('#support')!;
  const proof = root.querySelector<HTMLInputElement>('#proof')!;
  const leave = () => root.querySelector('a')!.click();
  return { resume, leave, message, support, more, proof };
}

beforeEach(() => sessionStorage.clear());

test('the same enquiry resumes once and unrelated enquiries stay empty', () => {
  const first = openForm('/contacto?servicio=108&accion=consultar');
  first.message.value = 'Autonomía para dos racks';
  first.more.open = true;
  first.support.checked = false;
  first.proof.value = 'previous';
  first.leave();

  const other = openForm('/contacto?servicio=102');
  other.resume();
  expect(other.message.value).toBe('');

  const same = openForm('/contacto?tituloOrigen=Equipos&servicio=108');
  same.resume();
  expect(same.message.value).toBe('Autonomía para dos racks');
  expect(same.more.open).toBe(true);
  expect(same.support.checked).toBe(false);
  expect(same.proof.value).toBe('original');

  const clean = openForm('/contacto?servicio=108');
  clean.resume();
  expect(clean.message.value).toBe('');
});

test('an expired enquiry is discarded on return', () => {
  const now = Date.now();
  const first = openForm('/contacto?servicio=108');
  first.message.value = 'Prueba';
  first.leave();
  jest.spyOn(Date, 'now').mockReturnValue(now + 31 * 60_000);
  const same = openForm('/contacto?servicio=108');
  same.resume();
  expect(same.message.value).toBe('');
  expect(sessionStorage.length).toBe(0);
});

test('switching between two enquiries preserves and consumes each draft independently', () => {
  for (const [code, text] of [['101', 'Red en dos sedes'], ['108', 'Autonomía para dos racks']]) {
    const enquiry = openForm('/contacto?sistema=' + code);
    enquiry.message.value = text;
    enquiry.leave();
  }

  const first = openForm('/contacto?sistema=101');
  first.resume();
  expect(first.message.value).toBe('Red en dos sedes');
  first.message.value = '';
  first.leave();

  const second = openForm('/contacto?sistema=108');
  second.resume();
  expect(second.message.value).toBe('Autonomía para dos racks');
  expect(sessionStorage.length).toBe(0);
});

test('a draft saved by the previous version survives starting another enquiry', () => {
  const context = contactDraftContext('http://localhost/contacto?sistema=101', '', 'Consulta');
  sessionStorage.setItem('umsa-contact-draft-v1', JSON.stringify({
    context, until: Date.now() + 60_000, optionalOpen: false, changes: { message: 'Red de datos' },
  }));
  const next = openForm('/contacto?sistema=103');
  next.message.value = 'Telefonía entre sedes';
  next.leave();
  const same = openForm('/contacto?sistema=101');
  same.resume();
  expect(same.message.value).toBe('Red de datos');
});

test('saving a second enquiry does not extend the life of the first', () => {
  const start = Date.now();
  const clock = jest.spyOn(Date, 'now').mockReturnValue(start);
  const first = openForm('/contacto?sistema=101');
  first.message.value = 'Red de datos';
  first.leave();
  clock.mockReturnValue(start + 20 * 60_000);
  const next = openForm('/contacto?sistema=103');
  next.message.value = 'Telefonía';
  next.leave();

  clock.mockReturnValue(start + 31 * 60_000);
  const expired = openForm('/contacto?sistema=101');
  expired.resume();
  expect(expired.message.value).toBe('');
  const active = openForm('/contacto?sistema=103');
  active.resume();
  expect(active.message.value).toBe('Telefonía');
  expect(sessionStorage.length).toBe(0);
  clock.mockRestore();
});
