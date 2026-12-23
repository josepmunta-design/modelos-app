import { text } from '../ui.js';

/*
 * La Genealogía tiene dos formas de verse: los tres planos (genealogy-trees.js) y
 * el lienzo con zoom (genealogy-canvas.js). Aquí se elige cuál y se lleva de una a
 * otra lo que se estaba mirando. Cuál y dónde va en `tree`, en la dirección.
 */
const FORMS = {
  trees: { load: () => import('./genealogy-trees.js'), label: () => text('Por planos', 'By levels') },
  canvas: { load: () => import('./genealogy-canvas.js'), label: () => text('Lienzo con zoom', 'Zoomable canvas') },
};
const formOf = state => state.tree === 'canvas' ? 'canvas' : 'trees';

export async function createView(host, context) {
  const views = new Map(), hosts = new Map();
  let state = null, active = false, shown = '', lastTree = '', carry = {}, loading = null;

  const picker = document.createElement('div');
  picker.className = 'genealogy-forms'; picker.setAttribute('role', 'group'); picker.setAttribute('aria-label', text('Forma de ver la genealogía', 'Genealogy display'));
  for (const [name, form] of Object.entries(FORMS)) {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.form = name; button.textContent = form.label(); picker.append(button);
  }
  picker.addEventListener('click', event => {
    const name = event.target.closest('[data-form]')?.dataset.form;
    if (!name || name === formOf(state)) return;
    context.travel(name === 'canvas' ? 'canvas' : state.modelId ? `model:${state.modelId}` : lastTree);
    picker.querySelector(`[data-form="${name}"]`).focus({ preventScroll: true });
  });

  async function ensure(name) {
    if (views.has(name)) return;
    const module = await FORMS[name].load(), node = document.createElement('div');
    node.className = `atlas-view genealogy-${name}`; node.hidden = true; host.append(node);
    try { views.set(name, await module.createView(node, context)); hosts.set(name, node); } catch (error) { node.remove(); throw error; }
  }
  // El lienzo no conoce los planos: recibe como selección el árbol que se miraba,
  // hasta que el lector elija otra cosa en él.
  function forCanvas() {
    if (state.modelId) carry = {};
    return { ...state, modelId: state.modelId || carry.model || '', ...(carry.school ? { group: 'school', target: carry.school } : {}) };
  }
  function show() {
    const name = formOf(state);
    if (!views.has(name)) {
      loading ||= ensure(name).finally(() => { loading = null; }).then(show, error => console.error('[Atlas] genealogy form failed', error));
      return;
    }
    const view = views.get(name);
    if (name !== shown) {
      if (shown) { views.get(shown).deactivate(); hosts.get(shown).hidden = true; }
      shown = name; hosts.get(name).hidden = false; hosts.get(name).querySelector('.atlas-view-tools').append(picker);
      picker.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.form === name)));
      view.update([], name === 'canvas' ? forCanvas() : state);
      if (active) view.activate();
    } else view.update([], name === 'canvas' ? forCanvas() : state);
  }
  function update(_models, next) {
    const before = state; state = next;
    if (next.tree !== 'canvas') lastTree = next.tree;
    else if (before?.tree !== 'canvas') {
      const [kind, ...rest] = lastTree.split(':'), value = rest.join(':');
      carry = kind === 'school' ? { school: value } : value ? { model: value } : {};
    }
    show();
  }
  await ensure(formOf(context.state()));
  return {
    update,
    activate() { active = true; if (shown) views.get(shown).activate(); },
    deactivate() { active = false; if (shown) views.get(shown).deactivate(); },
    destroy() { for (const view of views.values()) view.destroy(); host.replaceChildren(); },
  };
}
