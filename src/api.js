const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'https://study-coach-ai-backend.onrender.com';

export async function analyzePdf(file) {
  const body = new FormData();
  body.append('pdf', file);
  const res = await fetch(`${BACKEND_URL}/api/analyze-pdf`, { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.error || `Server responded ${res.status}`);
  return data;
}

// lost: the backend keeps one syllabus in memory and answers 400 once it is gone
export async function askCourse(question) {
  const res = await fetch(`${BACKEND_URL}/api/chat-course`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (res.status === 400) return { lost: true };
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.answer) throw new Error(`Server responded ${res.status}`);
  return { answer: data.answer };
}
