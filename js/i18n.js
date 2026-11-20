// UI strings: English + Mongolian.
import { getState } from './store.js';

const S = {
  en: {
    week: 'This week', tasks: 'Tasks', progress: 'Progress', settings: 'Settings', views: 'Views',
    term: 'Term', newTerm: 'New term', termName: 'Term name', start: 'Start', end: 'End', save: 'Save', add: 'Add', delete: 'Delete', cancel: 'Cancel',
    subjects: 'Subjects', subjectName: 'Subject name', addSubject: 'Add subject', noSubjects: 'Add your first subject to start planning.',
    task: 'Task', taskTitle: 'What do you need to do?', due: 'Due', type: 'Type', subject: 'Subject', addTask: 'Add task', noTasks: 'Nothing here yet.',
    homework: 'Homework', reading: 'Reading', project: 'Project', exam: 'Exam',
    all: 'All', open: 'Open', done: 'Done', overdue: 'Overdue', today: 'Today',
    prevWeek: 'Previous week', nextWeek: 'Next week', thisWeek: 'Today',
    termProgress: 'Term progress', daysLeft: (n) => `${n} days left`, dayOf: (a, b) => `Day ${a} of ${b}`,
    upcomingExams: 'Upcoming exams', inDays: (n) => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`, noExams: 'No exams coming up.',
    completed: (a, b) => `${a} of ${b} done`,
    data: 'Your data', exportData: 'Export backup', importData: 'Import backup', importOk: 'Backup imported.', importBad: 'That file is not a study planner backup.',
    language: 'Language', confirmDelete: 'Delete this? Its tasks will be removed too.', localNote: 'Everything is saved in this browser only. Export a backup to move it.',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  mn: {
    week: 'Энэ долоо хоног', tasks: 'Даалгавар', progress: 'Явц', settings: 'Тохиргоо', views: 'Хэсгүүд',
    term: 'Улирал', newTerm: 'Шинэ улирал', termName: 'Улирлын нэр', start: 'Эхлэх', end: 'Дуусах', save: 'Хадгалах', add: 'Нэмэх', delete: 'Устгах', cancel: 'Болих',
    subjects: 'Хичээлүүд', subjectName: 'Хичээлийн нэр', addSubject: 'Хичээл нэмэх', noSubjects: 'Төлөвлөж эхлэхийн тулд эхний хичээлээ нэмээрэй.',
    task: 'Даалгавар', taskTitle: 'Юу хийх вэ?', due: 'Хугацаа', type: 'Төрөл', subject: 'Хичээл', addTask: 'Даалгавар нэмэх', noTasks: 'Одоогоор хоосон байна.',
    homework: 'Гэрийн даалгавар', reading: 'Унших', project: 'Төсөл', exam: 'Шалгалт',
    all: 'Бүгд', open: 'Хийгээгүй', done: 'Хийсэн', overdue: 'Хоцорсон', today: 'Өнөөдөр',
    prevWeek: 'Өмнөх долоо хоног', nextWeek: 'Дараах долоо хоног', thisWeek: 'Өнөөдөр',
    termProgress: 'Улирлын явц', daysLeft: (n) => `${n} хоног үлдсэн`, dayOf: (a, b) => `${b}-аас ${a} дэх өдөр`,
    upcomingExams: 'Удахгүй болох шалгалт', inDays: (n) => n === 0 ? 'өнөөдөр' : n === 1 ? 'маргааш' : `${n} хоногийн дараа`, noExams: 'Ойрын шалгалт алга.',
    completed: (a, b) => `${b}-аас ${a} нь хийгдсэн`,
    data: 'Таны өгөгдөл', exportData: 'Нөөц татах', importData: 'Нөөц оруулах', importOk: 'Нөөц амжилттай орлоо.', importBad: 'Энэ файл төлөвлөгчийн нөөц биш байна.',
    language: 'Хэл', confirmDelete: 'Устгах уу? Холбогдох даалгаврууд бас устна.', localNote: 'Бүх мэдээлэл зөвхөн энэ хөтөч дээр хадгалагдана. Шилжүүлэхийн тулд нөөц татаж аваарай.',
    days: ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'],
  },
};

export const LANGS = { en: 'English', mn: 'Монгол' };
export function t(key, ...args) { const v = (S[getState().lang] || S.en)[key] ?? S.en[key] ?? key; return typeof v === 'function' ? v(...args) : v; }
