// Tiny DOM helpers + shared widgets.
import { t } from './i18n.js';
import { subjectsOf, subjectById, toggleTask, deleteTask, addTask, today, daysBetween, TASK_TYPES } from './store.js';

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') { for (const [p, val] of Object.entries(v)) if (val != null) p.startsWith('--') ? el.style.setProperty(p, val) : (el.style[p] = val); }
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : String(kid));
  return el;
}

export function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) { el = h('div', { class: 'toast', role: 'status' }); document.body.append(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200);
}

const fmt = (iso) => new Date(iso + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export function taskItem(task, { showDate = true } = {}) {
  const sub = subjectById(task.subjectId);
  const late = !task.done && daysBetween(today(), task.due) < 0;
  return h('div', { class: 'task' + (task.done ? ' done' : ''), style: { '--c': sub?.color } },
    h('input', { type: 'checkbox', checked: task.done, 'aria-label': task.title, onchange: () => toggleTask(task.id) }),
    h('div', { class: 'body' },
      h('div', { class: 'title' }, task.title),
      h('div', { class: 'meta' },
        sub && h('span', {}, sub.name),
        showDate && h('span', {}, fmt(task.due)),
        task.type === 'exam' && h('span', { class: 'badge exam' }, t('exam')),
        late && h('span', { class: 'badge overdue' }, t('overdue')))),
    h('button', { class: 'del', title: t('delete'), 'aria-label': t('delete'), onclick: () => deleteTask(task.id) }, '×'));
}

// Quick-add form. Returns null when there are no subjects yet.
export function taskForm(defaults = {}) {
  const subs = subjectsOf();
  if (!subs.length) return null;
  const title = h('input', { class: 'grow', placeholder: t('taskTitle'), required: true, 'aria-label': t('taskTitle') });
  const subject = h('select', { 'aria-label': t('subject') }, subs.map((s) => h('option', { value: s.id }, s.name)));
  const type = h('select', { 'aria-label': t('type') }, TASK_TYPES.map((k) => h('option', { value: k }, t(k))));
  const due = h('input', { type: 'date', value: defaults.due || today(), required: true, 'aria-label': t('due') });
  return h('form', { class: 'row', onsubmit: (e) => {
      e.preventDefault(); if (!title.value.trim()) return;
      addTask({ title: title.value.trim(), subjectId: subject.value, type: type.value, due: due.value });
    } }, title, subject, type, due, h('button', { class: 'btn primary' }, t('addTask')));
}
