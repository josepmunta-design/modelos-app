import { text, escapeHtml } from '../ui.js';
import { schoolIdOf } from './chronology-layout.js';

// Escuelas a elegir, una o varias, en las vistas que llevan su propia selección
// (Cronología y Red de afinidades). El aspecto está en controls.css.
export function createSchools(library) {
  const ids = new Map(), links = [...document.querySelectorAll('#librarySchools .library-school')];
  const order = links.map(link => link.dataset.librarySchool);
  const idOf = grupo => { if (!ids.has(grupo)) ids.set(grupo, schoolIdOf(library, grupo)); return ids.get(grupo); };
  const nameOf = grupo => links.find(link => link.dataset.librarySchool === idOf(grupo))?.querySelector('.library-school-name')?.textContent || library.schoolLabel(grupo);
  return {
    idOf, nameOf,
    // Las escuelas de unos modelos, en el orden de la Lista y con su recuento.
    available(models) {
      const counts = new Map();
      for (const model of models) { const id = idOf(model.grupo); if (id) counts.set(id, { id, grupo: model.grupo, count: (counts.get(id)?.count || 0) + 1 }); }
      const place = ({ id }) => { const at = order.indexOf(id); return at < 0 ? 99 : at; };
      return [...counts.values()].sort((a, b) => place(a) - place(b));
    },
    chips: ({ schools, selected, total, filter = '' }) => `${filter ? `<button type="button" data-clear aria-label="${escapeHtml(text(`Quitar el filtro ${filter}`, `Remove the filter ${filter}`))}">${escapeHtml(filter)} <small>×</small></button>` : ''}<button type="button" data-school="" aria-pressed="${!selected.length}">${text('Todas', 'All')} <small>${total}</small></button>${schools.map(({ id, grupo, count }) => `<button type="button" data-school="${escapeHtml(id)}" aria-pressed="${selected.includes(id)}" style="--schoolColor:${escapeHtml(library.color(grupo))}">${escapeHtml(nameOf(grupo))} <small>${count}</small></button>`).join('')}`,
    // Repinta los botones sin que el teclado pierda el que acaba de pulsar.
    fill(group, html) {
      const focused = group.contains(document.activeElement) ? document.activeElement.dataset.school : null;
      group.innerHTML = html;
      if (focused !== null) group.querySelector(`[data-school="${CSS.escape(focused || '')}"]`)?.focus({ preventScroll: true });
    },
    label(picker, { schools, selected }) {
      const chosen = selected.map(id => schools.find(school => school.id === id)).filter(Boolean), names = chosen.map(({ grupo }) => nameOf(grupo));
      picker.querySelector('summary span').textContent = !names.length ? text('Todas las escuelas', 'All schools') : names.length > 2 ? `${names.length} ${text('escuelas', 'schools')}` : names.join(text(' y ', ' and '));
      picker.style.setProperty('--schoolColor', chosen.length === 1 ? library.color(chosen[0].grupo) : '');
    },
    picker: () => `<details class="school-picker"><summary><span></span></summary><div class="school-chips" role="group" aria-label="${text('Escuelas', 'Schools')}"></div></details>`,
    bindPicker(picker) {
      document.addEventListener('pointerdown', event => { if (picker.open && !picker.contains(event.target)) picker.open = false; });
      picker.addEventListener('keydown', event => { if (event.key === 'Escape' && picker.open) { event.stopPropagation(); picker.open = false; picker.querySelector('summary').focus(); } });
    },
  };
}
const people = model => String(model.autores || '').split(';').map(name => name.trim()).filter(Boolean);
export const firstAuthor = model => people(model)[0] || '';
export const authorsOf = model => { const all = people(model); return all.length > 2 ? `${all[0]} ${text('y otros', 'and others')}` : all.join(text(' y ', ' and ')); };
export const plainClick = event => !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button);
export const stillSize = (still, name) => still.replace(/-s\.webp$/, name ? `-${name}.webp` : '.webp');
