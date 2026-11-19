// Data model + persistence (localStorage). Everything stays in the browser.
const KEY = 'study-planner:v1';
const listeners = new Set();

export const TASK_TYPES = ['homework', 'reading', 'project', 'exam'];
export const COLORS = ['#e4572e', '#f3a712', '#29a36a', '#2e86de', '#8e44ad', '#e84393', '#16a085', '#636e72'];

// ---------- dates (all dates are local 'YYYY-MM-DD' strings) ----------
export const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => toISO(new Date());
export const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
export const startOfWeek = (iso) => { const d = parseISO(iso); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow); return toISO(d); };

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

function blank() {
  const start = today();
  const term = { id: uid(), name: 'This term', start, end: addDays(start, 90) };
  return { version: 1, lang: 'en', activeTermId: term.id, terms: [term], subjects: [], tasks: [] };
}

// A hand-edited or older backup can arrive missing whole arrays; fill them in
// rather than letting the first .filter() call blow up on undefined.
function normalize(s) {
  return {
    version: 1,
    lang: s.lang === 'mn' ? 'mn' : 'en',
    activeTermId: s.activeTermId,
    terms: s.terms,
    subjects: Array.isArray(s.subjects) ? s.subjects : [],
    tasks: Array.isArray(s.tasks) ? s.tasks : [],
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.version === 1 && Array.isArray(s.terms) && s.terms.length) return normalize(s); }
  } catch { /* storage blocked or corrupt -> start fresh */ }
  return blank();
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep working in memory */ }
  listeners.forEach((fn) => fn(state));
}

export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const getState = () => state;
export function replaceState(next) {
  if (!next || next.version !== 1 || !Array.isArray(next.terms) || !next.terms.length) throw new Error('Not a study planner backup');
  state = normalize(next); if (!state.terms.some((t) => t.id === state.activeTermId)) state.activeTermId = state.terms[0].id; save();
}

// ---------- terms ----------
export const activeTerm = () => state.terms.find((t) => t.id === state.activeTermId) || state.terms[0];
export function setActiveTerm(id) { state.activeTermId = id; save(); }
export function addTerm({ name, start, end }) { const t = { id: uid(), name, start, end }; state.terms.push(t); state.activeTermId = t.id; save(); return t; }
export function updateTerm(id, patch) { const t = state.terms.find((x) => x.id === id); if (!t) return false; Object.assign(t, patch); save(); return true; }
export function deleteTerm(id) {
  if (state.terms.length === 1) return false;
  const subIds = new Set(state.subjects.filter((s) => s.termId === id).map((s) => s.id));
  state.tasks = state.tasks.filter((t) => !subIds.has(t.subjectId));
  state.subjects = state.subjects.filter((s) => s.termId !== id);
  state.terms = state.terms.filter((t) => t.id !== id);
  if (state.activeTermId === id) state.activeTermId = state.terms[0].id;
  save(); return true;
}

// ---------- subjects ----------
export const subjectsOf = (termId = activeTerm().id) => state.subjects.filter((s) => s.termId === termId);
export const subjectById = (id) => state.subjects.find((s) => s.id === id);
export function addSubject(name, color) {
  const used = subjectsOf().length;
  const s = { id: uid(), termId: activeTerm().id, name, color: color || COLORS[used % COLORS.length] };
  state.subjects.push(s); save(); return s;
}
export function updateSubject(id, patch) { const s = subjectById(id); if (!s) return false; Object.assign(s, patch); save(); return true; }
export function deleteSubject(id) { state.tasks = state.tasks.filter((t) => t.subjectId !== id); state.subjects = state.subjects.filter((s) => s.id !== id); save(); }

// ---------- tasks ----------
export const tasksOf = (termId = activeTerm().id) => { const ids = new Set(subjectsOf(termId).map((s) => s.id)); return state.tasks.filter((t) => ids.has(t.subjectId)); };
export function addTask({ title, subjectId, type = 'homework', due }) { const t = { id: uid(), title, subjectId, type, due, done: false }; state.tasks.push(t); save(); return t; }
export function updateTask(id, patch) { const t = state.tasks.find((x) => x.id === id); if (!t) return false; Object.assign(t, patch); save(); return true; }
export function toggleTask(id) { const t = state.tasks.find((x) => x.id === id); if (!t) return false; t.done = !t.done; save(); return true; }
export function deleteTask(id) { state.tasks = state.tasks.filter((t) => t.id !== id); save(); }

// ---------- settings ----------
export function setLang(lang) { state.lang = lang; save(); }
