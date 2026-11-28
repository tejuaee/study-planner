// Progress: how far into the term, completion per subject, exam countdown.
import { h } from '../ui.js';
import { t } from '../i18n.js';
import { activeTerm, subjectsOf, tasksOf, subjectById, today, daysBetween } from '../store.js';

const bar = (pct, color) => h('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': Math.round(pct), 'aria-valuemin': 0, 'aria-valuemax': 100 },
  h('span', { style: { width: `${Math.max(0, Math.min(100, pct))}%`, '--c': color } }));

export function render() {
  const term = activeTerm(), now = today(), all = tasksOf();
  // Both ends count as term days, so the first day reads "Day 1", not "Day 0".
  const total = Math.max(1, daysBetween(term.start, term.end) + 1);
  const elapsed = Math.max(0, Math.min(total, daysBetween(term.start, now) + 1));
  const left = Math.max(0, daysBetween(now, term.end));
  const doneAll = all.filter((x) => x.done).length;
  const exams = all.filter((x) => x.type === 'exam' && !x.done && x.due >= now).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 6);

  return h('div', { class: 'stack' },
    h('div', { class: 'grid2' },
      h('section', { class: 'panel' }, h('h2', {}, t('termProgress')),
        h('div', { class: 'big' }, t('daysLeft', left)), h('p', { class: 'muted' }, t('dayOf', elapsed, total)), bar(elapsed / total * 100)),
      h('section', { class: 'panel' }, h('h2', {}, t('tasks')),
        h('div', { class: 'big' }, all.length ? `${Math.round(doneAll / all.length * 100)}%` : '–'),
        h('p', { class: 'muted' }, t('completed', doneAll, all.length)), bar(all.length ? doneAll / all.length * 100 : 0, 'var(--ok)'))),
    h('section', { class: 'panel' }, h('h2', {}, t('subjects')),
      subjectsOf().length ? subjectsOf().map((s) => {
        const mine = all.filter((x) => x.subjectId === s.id), d = mine.filter((x) => x.done).length;
        return h('div', { class: 'prog-row' }, h('span', { class: 'row' }, h('span', { class: 'dot', style: { background: s.color } }), s.name),
          bar(mine.length ? d / mine.length * 100 : 0, s.color), h('span', { class: 'muted' }, `${d}/${mine.length}`));
      }) : h('p', { class: 'muted' }, t('noSubjects'))),
    h('section', { class: 'panel' }, h('h2', {}, t('upcomingExams')),
      exams.length ? h('div', { class: 'list' }, exams.map((x) => {
        const s = subjectById(x.subjectId), n = daysBetween(now, x.due);
        return h('div', { class: 'task', style: { '--c': s?.color } }, h('div', { class: 'body' },
          h('div', { class: 'title' }, x.title), h('div', { class: 'meta' }, h('span', {}, s?.name), h('span', {}, x.due))),
          h('span', { class: 'badge' + (n <= 3 ? ' exam' : '') }, t('inDays', n)));
      })) : h('p', { class: 'muted' }, t('noExams'))));
}
