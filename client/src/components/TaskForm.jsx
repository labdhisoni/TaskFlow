import { useState } from 'react';
import AiPanel from './AiPanel.jsx';

export default function TaskForm({ task, onSave, onClose }) {
  const [f, setF] = useState({
    title: task.title || '', description: task.description || '', status: task.status || 'todo',
    priority: task.priority || 'medium', category: task.category || 'General',
    deadline: task.deadline ? task.deadline.slice(0, 10) : '',
    subtasks: (task.subtasks || []).map((s) => ({ title: s.title, done: s.done })),
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try { await onSave({ ...f, deadline: f.deadline || null }); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={task._id ? 'Edit task' : 'New task'}>
      <form className="panel modal" onSubmit={submit}>
        <h2>{task._id ? 'Edit task' : 'New task'}</h2>
        <label>Title<input value={f.title} onChange={set('title')} required maxLength={120} autoFocus /></label>
        <label>Description<textarea rows={3} value={f.description} onChange={set('description')} maxLength={2000} /></label>
        <AiPanel title={f.title} description={f.description}
          onUseDescription={(d) => setF((s) => ({ ...s, description: d }))}
          onUseSteps={(steps) => setF((s) => ({ ...s, subtasks: [...s.subtasks, ...steps.map((t) => ({ title: t, done: false }))].slice(0, 30) }))} />
        <div className="two">
          <label>Status<select value={f.status} onChange={set('status')}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option></select></label>
          <label>Priority<select value={f.priority} onChange={set('priority')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
          <label>Category<input value={f.category} onChange={set('category')} required maxLength={40} /></label>
          <label>Deadline<input type="date" value={f.deadline} onChange={set('deadline')} /></label>
        </div>
        {f.subtasks.length > 0 && (
          <ul className="steps">{f.subtasks.map((s, i) => (
            <li key={i} className="row between"><span>{s.title}</span>
              <button type="button" className="link" onClick={() => setF({ ...f, subtasks: f.subtasks.filter((_, j) => j !== i) })}>Remove</button></li>))}</ul>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row gap end"><button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button></div>
      </form>
    </div>
  );
}
