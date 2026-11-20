// Tasks view: manage subjects, add tasks, filter the full list.
import { h, taskForm, taskItem } from '../ui.js';
import { t } from '../i18n.js';
import { subjectsOf, tasksOf, addSubject, deleteSubject, updateSubject, COLORS } from '../store.js';

const filter = { subject: 'all', status: 'open' };

function subjectsPanel() {
  const subs = subjectsOf();
  const name = h('input', { class: 'grow', placeholder: t('subjectName'), 'aria-label': t('subjectName') });
  const color = h('input', { type: 'color', value: COLORS[subs.length % COLORS.length], 'aria-label': 'Colour' });
  return h('section', { class: 'panel' }, h('h2', {}, t('subjects')),
    subs.length ? h('div', { class: 'chips' }, subs.map((s) => h('span', { class: 'chip' },
      h('input', { type: 'color', value: s.color, class: 'sr', id: 'c' + s.id, onchange: (e) => updateSubject(s.id, { color: e.target.value }) }),
      h('label', { for: 'c' + s.id, class: 'dot', style: { background: s.color, cursor: 'pointer' }, title: 'Colour' }), s.name,
      h('button', { 'aria-label': t('delete') + ' ' + s.name, onclick: () => confirm(t('confirmDelete')) && deleteSubject(s.id) }, '×'))))
      : h('p', { class: 'muted' }, t('noSubjects')),
    h('form', { class: 'row', style: { marginTop: '12px' }, onsubmit: (e) => { e.preventDefault(); if (name.value.trim()) addSubject(name.value.trim(), color.value); } },
      name, color, h('button', { class: 'btn' }, t('addSubject'))));
}

export function render() {
  const subs = subjectsOf();
  // Deleting the filtered subject (or switching term) leaves a stale id here,
  // which filtered every task away while the dropdown read "All".
  if (filter.subject !== 'all' && !subs.some((s) => s.id === filter.subject)) filter.subject = 'all';
  let list = tasksOf().slice().sort((a, b) => a.done - b.done || a.due.localeCompare(b.due));
  if (filter.subject !== 'all') list = list.filter((x) => x.subjectId === filter.subject);
  if (filter.status !== 'all') list = list.filter((x) => (filter.status === 'done') === x.done);
  const form = taskForm();
  const sel = (key, opts) => h('select', { 'aria-label': key, onchange: (e) => { filter[key] = e.target.value; document.dispatchEvent(new Event('rerender')); } },
    opts.map(([v, label]) => h('option', { value: v, selected: filter[key] === v }, label)));
  return h('div', { class: 'stack' },
    subjectsPanel(),
    form && h('section', { class: 'panel' }, h('h2', {}, t('addTask')), form),
    subs.length > 0 && h('section', { class: 'panel' },
      h('div', { class: 'row', style: { marginBottom: '10px' } }, h('h2', { style: { margin: '0 auto 0 0' } }, t('tasks')),
        sel('subject', [['all', t('all')], ...subs.map((s) => [s.id, s.name])]),
        sel('status', [['open', t('open')], ['done', t('done')], ['all', t('all')]])),
      list.length ? h('div', { class: 'list' }, list.map((x) => taskItem(x))) : h('p', { class: 'empty' }, t('noTasks'))));
}
