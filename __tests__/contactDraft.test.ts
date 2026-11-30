import { installContactDraft } from '../src/lib/contactDraft';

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
