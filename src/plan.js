export const DAYS = 7;
const STORE = 'studycoach.v1';

export function parsePlan(text = '') {
  const clean = text.split('\n').map((l) => l.replace(/\*\*|^[\s#>*-]+/g, '').trim()).filter(Boolean);
  const dayLines = clean.filter((l) => /^day\s*\d/i.test(l));
  const days = (dayLines.length ? dayLines : clean).slice(0, DAYS).map((line) => {
    const rest = line.replace(/^day\s*\d+\s*[:.\-–—)]*\s*/i, '');
    const [, topic, action = ''] = rest.match(/^(.*?)(?:\s+[–—-]\s+(.*))?$/);
    return { topic, action };
  });
  while (days.length && days.length < DAYS) days.push({ topic: 'Revision', action: '' });
  return days;
}

// Day 7 is the day before the exam
export function dayDate(exam, i) {
  if (!exam) return null;
  const [y, m, d] = exam.split('-').map(Number);
  return new Date(y, m - 1, d - (DAYS - i));
}

export const formatDate = (date, options) => date.toLocaleDateString('en-GB', options);

export const planText = (days) =>
  days.map((d, i) => `Day ${i + 1}: ${d.topic}${d.action ? ` – ${d.action}` : ''}`).join('\n');

export function loadSaved() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORE));
    return saved?.plan?.days?.length === DAYS ? saved : null;
  } catch {
    return null;
  }
}

export function save(value) {
  try {
    window.localStorage.setItem(STORE, JSON.stringify(value));
  } catch {
    // storage can be unavailable (private mode); the plan then lasts for this visit only
  }
}

const quick = (name, code, resources, topics) => ({
  name,
  plan: { kind: 'quick', title: name, meta: code, resources, days: topics.map((topic) => ({ topic, action: '' })) },
});

export const QUICK_PLANS = [
  quick('Data Structures', 'CS3201', 'GeeksforGeeks\nLeetCode', ['Arrays and strings', 'Linked lists and stacks', 'Trees, BFS and DFS', 'Graphs and Dijkstra', 'Sorting and searching', 'Dynamic programming and greedy', 'Mock test']),
  quick('Operating Systems', 'CS3202', 'Galvin\nGeeksforGeeks', ['Processes and threads', 'CPU scheduling', 'Deadlock', 'Memory management', 'Virtual memory', 'File systems', 'Practice']),
  quick('Computer Networks', 'CS3203', 'Kurose\nGeeksforGeeks', ['OSI model', 'IP addressing', 'TCP and UDP', 'Routing', 'Application layer', 'Wireshark', 'NS3']),
];
