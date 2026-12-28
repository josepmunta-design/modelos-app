import { text } from '../ui.js';

/*
 * El Mapamundi tiene dos formas de verse: el globo, que cuenta cómo viajan las ideas
 * (map-globe.js), y el mapa plano con zoom de calles (map-flat.js), el original. Cuál
 * y dónde va en `place`, en la dirección.
 */
const FORMS = {
  globe: { load: () => import('./map-globe.js'), label: () => text('Globo', 'Globe') },
  flat: { load: () => import('./map-flat.js'), label: () => text('Mapa plano', 'Flat map') },
};
const formOf = state => state.place === 'flat' ? 'flat' : 'globe';

export async function createView(host, context) {
  const forms = new Map();
  let state = null, active = false, shown = '', loading = null;

  async function ensure(name) {
    if (forms.has(name)) return;
    const module = await FORMS[name].load(), node = document.createElement('div');
    node.className = `atlas-view map-${name}`; node.hidden = true; host.append(node);
    try {
      const view = await module.createView(node, context), button = document.createElement('button'), other = name === 'flat' ? 'globe' : 'flat';
      button.type = 'button'; button.className = 'map-form'; button.textContent = FORMS[other].label();
      button.addEventListener('click', () => context.travelMap(other === 'flat' ? 'flat' : ''));
      node.querySelector('.globe-bar, .atlas-view-tools').append(button);
      forms.set(name, { view, node });
    } catch (error) { node.remove(); throw error; }
  }
  function show() {
    const name = formOf(state), form = forms.get(name);
    if (!form) {
      loading ||= ensure(name).finally(() => { loading = null; }).then(show, error => console.error('[Atlas] map form failed', error));
      return;
    }
    const changed = name !== shown;
    if (changed && shown) { forms.get(shown).view.deactivate(); forms.get(shown).node.hidden = true; }
    shown = name; form.node.hidden = false;
    form.view.update(context.data.models(), state);
    if (changed && active) form.view.activate();
  }
  await ensure(formOf(context.state()));
  return {
    update(_models, next) { state = next; show(); },
    activate() { active = true; forms.get(shown)?.view.activate(); },
    deactivate() { active = false; forms.get(shown)?.view.deactivate(); },
    reveal(id) { forms.get(shown)?.view.reveal?.(id); },
    destroy() { for (const { view } of forms.values()) view.destroy(); host.replaceChildren(); },
  };
}
