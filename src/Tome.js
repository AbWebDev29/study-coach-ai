import { useState } from 'react';
import { dayDate, formatDate } from './plan';

export default function Tome({ plan, index, done, exam, messages, asking, onToggle, onAsk, onNewSyllabus }) {
  const [draft, setDraft] = useState('');
  const [more, setMore] = useState(false);
  const day = plan.days[index];
  const pdf = plan.kind === 'pdf';
  const date = dayDate(exam, index);
  const when = done ? ' Done.' : date ? ` ${formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}.` : '';
  const preview = plan.preview || '';

  const submit = (e) => {
    e.preventDefault();
    if (!draft.trim() || asking) return;
    onAsk(draft.trim());
    setDraft('');
  };

  return (
    <div className="tome">
      <section className="leaf" aria-label="Selected day">
        <p style={{ color: '#9c362c', fontWeight: 600 }}>Day {index + 1} of {plan.days.length}.{when}</p>
        <h2>{day.topic}</h2>
        {day.action && <p>{day.action}</p>}
        <div className="row">
          <button type="button" className="btn main" onClick={onToggle}>Mark day {index + 1} {done ? 'not done' : 'done'}</button>
          {pdf && <button type="button" className="btn" disabled={asking} onClick={() => onAsk(`What is planned on day ${index + 1}?`)}>Ask about day {index + 1}</button>}
        </div>
        {pdf ? (
          <>
            <h3>From your syllabus</h3>
            <p className="a">{more || preview.length <= 190 ? preview : `${preview.slice(0, 190).trim()}…`}</p>
            {preview.length > 190 && <button type="button" className="link" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Show less' : 'Show more'}</button>}
          </>
        ) : (
          <><h3>Resources</h3><p className="a">{plan.resources}</p></>
        )}
      </section>
      <section className="leaf" aria-label="Questions">
        <h2>Ask the librarian</h2>
        {pdf ? (
          <>
            <div role="log" className="days-log">
              {messages.map((m, i) => (
                <div key={i} className="days-log">
                  <p className="q">{m.q}</p>
                  <p className="a" style={{ color: m.problem ? '#9c362c' : undefined }}>{m.a || 'Looking it up…'}</p>
                  {m.problem === 'lost' && <button type="button" className="btn" onClick={onNewSyllabus}>Upload syllabus again</button>}
                  {m.problem === 'offline' && <button type="button" className="btn" disabled={asking} onClick={() => onAsk(m.q, i)}>Ask again</button>}
                </div>
              ))}
            </div>
            {!messages.length && <p>Ask what a day covers, or type a topic to check that it is in your syllabus.</p>}
            <form className="row" onSubmit={submit} style={{ marginTop: 'auto', flexWrap: 'nowrap' }}>
              <input type="text" className="field" aria-label="Your question" autoComplete="off" placeholder="What is planned on day 3?" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit" className="btn main" disabled={asking}>Ask</button>
            </form>
          </>
        ) : (
          <>
            <p>Questions are answered from your own syllabus. Upload the PDF for this course to ask about it.</p>
            <button type="button" className="btn main" style={{ alignSelf: 'flex-start' }} onClick={onNewSyllabus}>Upload a syllabus</button>
          </>
        )}
      </section>
    </div>
  );
}
