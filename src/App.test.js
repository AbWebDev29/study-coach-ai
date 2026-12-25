import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { parsePlan } from './plan';

const PLAN = Array.from({ length: 7 }, (_, i) => `Day ${i + 1}: Topic ${i + 1} – Do task ${i + 1}.`).join('\n');
const reply = (status, body) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) });
const upload = () =>
  fireEvent.change(screen.getByLabelText('Syllabus PDF'), {
    target: { files: [new File(['x'], 'dbms.pdf', { type: 'application/pdf' })] },
  });

beforeEach(() => {
  window.localStorage.clear();
  global.fetch = jest.fn();
});

test('parsePlan reads dashed, bold and hyphenated lines', () => {
  const days = parsePlan('**Day 1:** B+ trees - Trace inserts.\nDay 2: Two-phase locking');
  expect(days[0]).toEqual({ topic: 'B+ trees', action: 'Trace inserts.' });
  expect(days[1]).toEqual({ topic: 'Two-phase locking', action: '' });
  expect(days).toHaveLength(7);
});

test('upload shows the plan, and a lost syllabus is explained', async () => {
  fetch
    .mockReturnValueOnce(reply(200, { success: true, pages: 2, studyPlan: PLAN, syllabusPreview: 'DBMS', fullTextLength: 4 }))
    .mockReturnValueOnce(reply(400, { success: false }));
  render(<App />);
  upload();
  expect(await screen.findByRole('heading', { name: 'Topic 1' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Ask about day 1' }));
  expect(await screen.findByText(/no longer has your syllabus/)).toBeInTheDocument();
});

test('a server error is shown with a retry', async () => {
  fetch.mockReturnValueOnce(reply(500, { success: false, error: 'Azure analysis failed' }));
  render(<App />);
  upload();
  expect(await screen.findByRole('alert')).toHaveTextContent('Azure analysis failed');
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
});

test('a PDF without text is reported as a scan', async () => {
  fetch.mockReturnValueOnce(reply(200, { success: true, pages: 1, studyPlan: '', fullTextLength: 0 }));
  render(<App />);
  upload();
  expect(await screen.findByRole('heading', { name: 'No readable text in this PDF' })).toBeInTheDocument();
});

test('finished days survive a reload', () => {
  const { unmount } = render(<App />);
  window.scrollTo = jest.fn();
  fireEvent.click(screen.getByRole('button', { name: /Data Structures/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mark day 1 done' }));
  unmount();
  render(<App />);
  expect(screen.getByRole('button', { name: 'Day 1: Arrays and strings, done' })).toBeInTheDocument();
});
