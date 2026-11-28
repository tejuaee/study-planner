// Week board: Mon-Sun columns with the tasks due each day.
import { h, taskForm, taskItem } from '../ui.js';
import { t } from '../i18n.js';
import { tasksOf, subjectsOf, today, addDays, startOfWeek } from '../store.js';

let weekStart = startOfWeek(today());
const go = (n) => { weekStart = n === 0 ? startOfWeek(today()) : addDays(weekStart, 7 * n); document.dispatchEvent(new Event('rerender')); };

export function render() {
  if (!subjectsOf().length) return h('div', { class: 'panel empty' }, t('noSubjects'));
  const all = tasksOf(), now = today();
  const end = addDays(weekStart, 6);
  const range = `${new Date(weekStart + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${new Date(end + 'T00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  const days = [...Array(7)].map((_, i) => {
    const iso = addDays(weekStart, i);
    const items = all.filter((x) => x.due === iso).sort((a, b) => a.done - b.done || (b.type === 'exam') - (a.type === 'exam'));
    return h('section', { class: 'day' + (iso === now ? ' is-today' : ''), 'aria-label': iso },
      h('div', { class: 'day-label' }, h('b', {}, t('days')[i]), h('span', {}, iso === now ? t('today') : Number(iso.slice(8)))),
      items.map((x) => taskItem(x, { showDate: false })));
  });
  // Everything overdue that isn't already in one of this week's columns. Looking
  // at a past week used to hide tasks that fell overdue after it.
  const overdue = all.filter((x) => !x.done && x.due < now && (x.due < weekStart || x.due > end) && weekStart <= now);
  return h('div', { class: 'stack' },
    h('section', { class: 'panel' }, taskForm({ due: now >= weekStart && now <= end ? now : weekStart })),
    overdue.length > 0 && h('section', { class: 'panel' }, h('h2', {}, `${t('overdue')} (${overdue.length})`), h('div', { class: 'list' }, overdue.map((x) => taskItem(x)))),
    h('div', {},
      h('div', { class: 'week-head' }, h('h2', {}, range),
        h('button', { class: 'btn icon', 'aria-label': t('prevWeek'), onclick: () => go(-1) }, '‹'),
        h('button', { class: 'btn', onclick: () => go(0) }, t('thisWeek')),
        h('button', { class: 'btn icon', 'aria-label': t('nextWeek'), onclick: () => go(1) }, '›')),
      h('div', { class: 'week' }, days)));
}
