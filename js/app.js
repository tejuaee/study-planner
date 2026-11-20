// App shell: header with term switcher, tabs, and re-rendering on every change.
import { h } from './ui.js';
import { t } from './i18n.js';
import { getState, subscribe, activeTerm, setActiveTerm } from './store.js';
import * as week from './views/week.js';
import * as tasks from './views/tasks.js';
import * as progress from './views/progress.js';
import * as settings from './views/settings.js';

const VIEWS = { week, tasks, progress, settings };
let current = location.hash.slice(1) in VIEWS ? location.hash.slice(1) : Object.keys(VIEWS)[0];

function header() {
  const s = getState();
  const top = document.querySelector('.top');
  top.replaceChildren(
    h('h1', { class: 'brand' }, 'Study Planner'),
    h('label', { class: 'term-switch' }, h('span', { class: 'muted' }, t('term')),
      h('select', { onchange: (e) => setActiveTerm(e.target.value) },
        s.terms.map((x) => h('option', { value: x.id, selected: x.id === activeTerm().id }, x.name)))));
  document.documentElement.lang = s.lang;
}

const show = (k) => { current = k; location.hash = k; render(); };

// A tablist is expected to be one tab stop with left/right moving between
// tabs, so only the selected tab is focusable and the arrows do the rest.
function tabs() {
  const keys = Object.keys(VIEWS);
  return h('nav', { class: 'tabs', role: 'tablist', 'aria-label': t('views') }, keys.map((k, i) =>
    h('button', {
      class: 'tab', role: 'tab', id: 'tab-' + k, 'aria-controls': 'panel',
      'aria-selected': String(k === current), tabindex: k === current ? 0 : -1,
      onclick: () => show(k),
      onkeydown: (e) => {
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        show(keys[(i + step + keys.length) % keys.length]);
        document.getElementById('tab-' + current)?.focus();
      },
    }, t(k))));
}

function render() {
  header();
  const app = document.getElementById('app');
  const y = window.scrollY;
  app.replaceChildren(tabs(), h('div', { id: 'panel', role: 'tabpanel', 'aria-labelledby': 'tab-' + current, tabindex: -1 }, VIEWS[current].render()));
  window.scrollTo(0, y);
}

// The hash is read once at startup, so back and forward have to be handled
// too, or the URL and the selected tab drift apart.
window.addEventListener('hashchange', () => {
  const next = location.hash.slice(1);
  if (next in VIEWS && next !== current) { current = next; render(); }
});

subscribe(render);
document.addEventListener('rerender', render);
render();
