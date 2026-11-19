// Run with: npm test
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
const S = await import('../js/store.js');

beforeEach(() => S.replaceState({ version: 1, lang: 'en', activeTermId: 'a', terms: [{ id: 'a', name: 'A', start: '2026-09-01', end: '2026-12-20' }], subjects: [], tasks: [] }));

test('date helpers work in local days', () => {
  assert.equal(S.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(S.daysBetween('2026-11-01', '2026-11-18'), 17);
  assert.equal(S.startOfWeek('2026-11-18'), '2026-11-16'); // Wed -> Mon
  assert.equal(S.startOfWeek('2026-11-22'), '2026-11-16'); // Sun -> Mon
});

test('subjects get palette colours and belong to the active term', () => {
  const s = S.addSubject('Math');
  assert.equal(s.termId, 'a');
  assert.equal(s.color, S.COLORS[0]);
  assert.equal(S.addSubject('Art').color, S.COLORS[1]);
});

test('tasks toggle and stay scoped to their term', () => {
  const m = S.addSubject('Math');
  const t1 = S.addTask({ title: 'Quiz', subjectId: m.id, type: 'exam', due: '2026-11-20' });
  S.toggleTask(t1.id);
  assert.equal(S.tasksOf()[0].done, true);
  S.addTerm({ name: 'B', start: '2027-01-10', end: '2027-05-01' });
  assert.equal(S.tasksOf().length, 0, 'new term starts empty');
  assert.equal(S.tasksOf('a').length, 1);
});

test('deleting a subject removes its tasks; the last term cannot be deleted', () => {
  const m = S.addSubject('Math');
  S.addTask({ title: 'HW', subjectId: m.id, due: '2026-11-19' });
  S.deleteSubject(m.id);
  assert.equal(S.getState().tasks.length, 0);
  assert.equal(S.deleteTerm('a'), false);
});

test('changes persist to storage and bad backups are rejected', () => {
  S.addSubject('Physics');
  assert.match(mem.get('study-planner:v1'), /Physics/);
  assert.throws(() => S.replaceState({ nope: true }));
});

test('updates against an unknown id are refused, not thrown', () => {
  assert.equal(S.updateTask('nope', { done: true }), false);
  assert.equal(S.toggleTask('nope'), false);
  assert.equal(S.updateSubject('nope', { name: 'x' }), false);
  assert.equal(S.updateTerm('nope', { name: 'x' }), false);
  const m = S.addSubject('Math');
  assert.equal(S.updateSubject(m.id, { name: 'Maths' }), true);
  assert.equal(S.subjectById(m.id).name, 'Maths');
});

test('a backup missing subjects or tasks still loads', () => {
  S.replaceState({ version: 1, activeTermId: 'a', terms: [{ id: 'a', name: 'A', start: '2026-09-01', end: '2026-12-20' }] });
  assert.deepEqual(S.getState().subjects, []);
  assert.deepEqual(S.getState().tasks, []);
  assert.equal(S.getState().lang, 'en', 'unknown lang falls back to English');
  assert.equal(S.tasksOf().length, 0);
});

test('an unknown activeTermId falls back to the first term', () => {
  S.replaceState({ version: 1, lang: 'mn', activeTermId: 'gone', terms: [{ id: 'b', name: 'B', start: '2026-09-01', end: '2026-12-20' }], subjects: [], tasks: [] });
  assert.equal(S.activeTerm().id, 'b');
  assert.equal(S.getState().lang, 'mn');
});
