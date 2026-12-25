import { useEffect, useRef, useState } from 'react';
import './App.css';
import { analyzePdf, askCourse } from './api';
import { DAYS, QUICK_PLANS, dayDate, formatDate, loadSaved, parsePlan, planText, save } from './plan';
import House from './art/House';
import { Defs, Ground, Sky } from './art/Scenery';
import Tome from './Tome';

const fresh = () => Array(DAYS).fill(false);
const firstOpen = (done) => Math.max(done.indexOf(false), 0);

export default function App() {
  const [saved] = useState(loadSaved);
  const [screen, setScreen] = useState(saved ? 'plan' : 'upload'); // upload | reading | failed | scan | plan
  const [plan, setPlan] = useState(saved?.plan || null);
  const [done, setDone] = useState(saved?.done || fresh);
  const [exam, setExam] = useState(saved?.exam || '');
  const [messages, setMessages] = useState(saved?.messages || []);
  const [open, setOpen] = useState(() => firstOpen(saved?.done || fresh()));
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [seconds, setSeconds] = useState(0);
  const [asking, setAsking] = useState(false);
  const [copied, setCopied] = useState('');
  const input = useRef(null);
  const planId = useRef(0); // ignores chat replies that arrive after the plan changed
  const busy = useRef(false);

  useEffect(() => {
    if (plan) save({ plan, done, exam, messages: messages.filter((m) => m.a) });
  }, [plan, done, exam, messages]);

  useEffect(() => {
    if (screen !== 'reading') return undefined;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [screen]);

  const showPlan = (next) => {
    planId.current += 1;
    setPlan(next);
    setDone(fresh());
    setOpen(0);
    setExam('');
    setMessages([]);
    setAsking(false);
    setScreen('plan');
  };

  const read = async (pdf) => {
    if (!pdf || busy.current) return;
    if (pdf.type !== 'application/pdf') {
      setNote(`${pdf.name} is not a PDF. Save it as a PDF and try again.`);
      setScreen('upload');
      return;
    }
    busy.current = true;
    setFile(pdf);
    setNote('');
    setSeconds(0);
    setScreen('reading');
    try {
      const data = await analyzePdf(pdf);
      if (data.fullTextLength === 0) {
        setScreen('scan');
        return;
      }
      const days = parsePlan(data.studyPlan);
      if (!days.length) throw new Error('The study plan came back empty');
      showPlan({ kind: 'pdf', title: pdf.name, meta: `${data.pages} ${data.pages === 1 ? 'page' : 'pages'}`, preview: data.syllabusPreview, days });
    } catch (err) {
      setError(err.message);
      setScreen('failed');
    } finally {
      busy.current = false;
    }
  };

  // retryAt replaces a failed message instead of adding a new one
  const ask = async (question, retryAt) => {
    const id = planId.current;
    const at = retryAt ?? messages.length;
    const put = (message) => setMessages((list) => Object.assign([...list], { [at]: { q: question, ...message } }));
    put({ a: '' });
    setAsking(true);
    try {
      const reply = await askCourse(question);
      if (id !== planId.current) return;
      put(reply.lost
        ? { a: 'The server no longer has your syllabus. Upload it again to keep asking. Your plan and finished days stay here.', problem: 'lost' }
        : { a: reply.answer });
    } catch {
      if (id === planId.current) put({ a: 'No answer came back. Check your connection, then ask again.', problem: 'offline' });
    } finally {
      if (id === planId.current) setAsking(false);
    }
  };

  const toggle = () => {
    const next = done.map((v, i) => (i === open ? !v : v));
    setDone(next);
    if (next[open] && next.includes(false)) setOpen(next.indexOf(false));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(planText(plan.days));
      setCopied('Plan copied');
    } catch {
      setCopied("Couldn't copy");
    }
    setTimeout(() => setCopied(''), 2200);
  };

  const isPlan = screen === 'plan' && plan;
  const bad = screen === 'failed' || screen === 'scan';
  const current = done.indexOf(false);
  const count = done.filter(Boolean).length;
  const choose = () => input.current.click();
  const toUpload = () => setScreen('upload');

  const title = {
    upload: 'Your syllabus, a street of seven books',
    reading: 'Lighting up your week',
    scan: 'No readable text in this PDF',
    failed: "The plan wasn't made",
    plan: plan?.title,
  }[screen];
  const sub = {
    upload: 'Upload it and get one book for each day of study before your exam.',
    reading: `Reading ${file?.name}. ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}. Keep this tab open.`,
    scan: 'Your street stays dark until a plan is made.',
    failed: 'Your street stays dark until a plan is made.',
    plan: `${plan?.meta}. ${count === DAYS ? 'All 7 days done' : `${count} of 7 days done`}.`,
  }[screen];

  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); read(e.dataTransfer.files[0]); }}>
      <Defs />
      <div className={bad ? 'sky dark' : 'sky'}>
        <Sky />
        <div className="wrap">
          <header>
            <div className="logo">StudyCoach</div>
            <div className="row">
              {isPlan && <><button type="button" className="btn sky-b" onClick={copy}>{copied || 'Copy plan'}</button><button type="button" className="btn sky-b" onClick={toUpload}>New syllabus</button></>}
              {screen === 'upload' && plan && <button type="button" className="btn sky-b" onClick={() => setScreen('plan')}>Back to your plan</button>}
            </div>
          </header>
          <div className="hero">
            <div style={{ flex: '1 1 320px', minWidth: 0 }}>
              <h1>{title}</h1>
              <p className="sub" role="status">{sub}</p>
            </div>
            {screen === 'upload' && (
              <div className="panel">
                <button type="button" className="btn main" style={{ width: '100%', fontSize: 20, minHeight: 56 }} onClick={choose}>Choose a syllabus PDF</button>
                <p>{note || 'Or drop a PDF anywhere on this page.'}</p>
              </div>
            )}
            {bad && (
              <div className="panel bad" role="alert">
                <p>{screen === 'scan' ? 'It looks like a scan or a photo. Upload a version where you can select the text.' : `The PDF could not be turned into a plan. Server message: ${error}`}</p>
                <div className="row" style={{ marginTop: 14 }}>
                  {screen === 'failed' && <button type="button" className="btn main" onClick={() => read(file)}>Try again</button>}
                  <button type="button" className="btn" onClick={toUpload}>Choose another PDF</button>
                </div>
              </div>
            )}
            {isPlan && (
              <label className="row" style={{ fontWeight: 600 }}>Exam date <input type="date" value={exam} onChange={(e) => setExam(e.target.value)} /></label>
            )}
          </div>
        </div>

        <div className="street" role="group" aria-label="Your seven days">
          {fresh().map((_, i) => {
            const day = isPlan ? plan.days[i] : null;
            const isDone = Boolean(isPlan && done[i]);
            const here = Boolean(isPlan && i === current);
            const date = isPlan ? dayDate(exam, i) : null;
            const foot = isDone ? 'Done' : here ? 'Today' : date ? formatDate(date, { day: 'numeric', month: 'short' }) : '';
            const label = day ? `Day ${i + 1}: ${day.topic}${isDone ? ', done' : ''}${here ? ', today' : ''}` : `Day ${i + 1}, not planned yet`;
            return (
              <button key={i} type="button" className="house" aria-label={label} aria-pressed={Boolean(isPlan && i === open)}
                onClick={() => { if (isPlan) setOpen(i); else if (screen === 'upload') choose(); }}>
                <House index={i} topic={day?.topic} done={isDone} here={here} lit={isDone || here} foot={foot} reading={screen === 'reading'} />
              </button>
            );
          })}
        </div>
        <Ground />
      </div>

      <main className="wrap">
        {screen === 'upload' && (
          <section className="quick">
            <h2 style={{ flex: '1 1 250px' }}>No syllabus to hand? Borrow a ready-made week.</h2>
            <div className="row" style={{ flex: '3 1 520px' }}>
              {QUICK_PLANS.map((q, k) => (
                <button key={q.name} type="button" className="vol" style={{ background: ['#8f3128', '#1f4f41', '#4b3375'][k] }} onClick={() => { showPlan(q.plan); window.scrollTo(0, 0); }}>
                  {q.name}<small>{q.plan.meta}</small>
                </button>
              ))}
            </div>
          </section>
        )}
        {isPlan && (
          <Tome key={planId.current} plan={plan} index={open} done={done[open]} exam={exam} messages={messages} asking={asking}
            onToggle={toggle} onAsk={ask} onNewSyllabus={toUpload} />
        )}
      </main>
      <input ref={input} type="file" accept="application/pdf" className="visually-hidden" tabIndex={-1} aria-label="Syllabus PDF"
        onChange={(e) => { read(e.target.files[0]); e.target.value = ''; }} />
    </div>
  );
}
