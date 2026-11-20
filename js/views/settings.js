// Settings: terms, language, backup export/import.
import { h, toast } from '../ui.js';
import { t, LANGS } from '../i18n.js';
import { getState, activeTerm, addTerm, updateTerm, deleteTerm, setLang, replaceState, today, addDays } from '../store.js';

function termPanel() {
  const term = activeTerm();
  const name = h('input', { value: term.name, class: 'grow', 'aria-label': t('termName') });
  const start = h('input', { type: 'date', value: term.start, 'aria-label': t('start') });
  const end = h('input', { type: 'date', value: term.end, 'aria-label': t('end') });
  const nName = h('input', { class: 'grow', placeholder: t('termName'), 'aria-label': t('termName') });
  const nStart = h('input', { type: 'date', value: today(), 'aria-label': t('start') });
  const nEnd = h('input', { type: 'date', value: addDays(today(), 90), 'aria-label': t('end') });
  return h('section', { class: 'panel stack' },
    h('h2', {}, t('term')),
    h('form', { class: 'row', onsubmit: (e) => { e.preventDefault(); if (end.value < start.value) return; updateTerm(term.id, { name: name.value.trim() || term.name, start: start.value, end: end.value }); toast(t('save') + ' ✓'); } },
      name, start, end, h('button', { class: 'btn primary' }, t('save')),
      getState().terms.length > 1 && h('button', { type: 'button', class: 'btn danger', onclick: () => confirm(t('confirmDelete')) && deleteTerm(term.id) }, t('delete'))),
    h('h2', {}, t('newTerm')),
    h('form', { class: 'row', onsubmit: (e) => { e.preventDefault(); if (!nName.value.trim() || nEnd.value < nStart.value) return; addTerm({ name: nName.value.trim(), start: nStart.value, end: nEnd.value }); } },
      nName, nStart, nEnd, h('button', { class: 'btn' }, t('add'))));
}

function exportData() {
  const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `study-planner-${today()}.json` });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function importData(file) {
  const r = new FileReader();
  r.onload = () => { try { replaceState(JSON.parse(r.result)); toast(t('importOk')); } catch { toast(t('importBad')); } };
  r.onerror = () => toast(t('importBad'));
  r.readAsText(file);
}

export function render() {
  // The value has to be cleared: picking the same file twice in a row fires no
  // change event, so a second import looked like nothing had happened.
  const picker = h('input', { type: 'file', accept: 'application/json,.json', class: 'sr',
    onchange: (e) => { const file = e.target.files[0]; e.target.value = ''; if (file) importData(file); } });
  return h('div', { class: 'stack' },
    termPanel(),
    h('section', { class: 'panel' }, h('h2', {}, t('language')),
      h('div', { class: 'row' }, Object.entries(LANGS).map(([k, label]) =>
        h('button', { class: 'btn' + (getState().lang === k ? ' primary' : ''), onclick: () => setLang(k) }, label)))),
    h('section', { class: 'panel' }, h('h2', {}, t('data')), h('p', { class: 'muted' }, t('localNote')),
      h('div', { class: 'row' }, h('button', { class: 'btn', onclick: exportData }, t('exportData')),
        h('button', { class: 'btn', onclick: () => picker.click() }, t('importData')), picker)));
}
