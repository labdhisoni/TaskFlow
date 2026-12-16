const label = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };
const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function TaskCard({ task, onEdit, onDelete, onUpdate }) {
  const overdue = task.deadline && task.status !== 'done' && new Date(task.deadline) < new Date();
  const done = task.subtasks.filter((s) => s.done).length;
  const toggle = (i) => onUpdate({ subtasks: task.subtasks.map((s, j) => ({ title: s.title, done: j === i ? !s.done : s.done })) });
  return (
    <article className={`panel card p-${task.priority}`}>
      <div className="row between"><h3>{task.title}</h3><span className={`tag pri-${task.priority}`}>{task.priority}</span></div>
      {task.description && <p className="muted clamp">{task.description}</p>}
      <div className="row wrap gap">
        <select className={`status s-${task.status}`} value={task.status} aria-label="Change status" onChange={(e) => onUpdate({ status: e.target.value })}>
          {Object.entries(label).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <span className="tag">{task.category}</span>
        {task.deadline && <span className={overdue ? 'tag danger' : 'tag'}>{overdue ? 'Overdue: ' : 'Due '}{fmt(task.deadline)}</span>}
      </div>
      {task.subtasks.length > 0 && (
        <div>
          <small className="muted">{done} of {task.subtasks.length} steps done</small>
          <ul className="steps">{task.subtasks.map((s, i) => (
            <li key={s._id || i}><label><input type="checkbox" checked={s.done} onChange={() => toggle(i)} /> <span className={s.done ? 'struck' : ''}>{s.title}</span></label></li>))}</ul>
        </div>
      )}
      <div className="row gap"><button className="btn sm" onClick={onEdit}>Edit</button><button className="btn sm danger-btn" onClick={onDelete}>Delete</button></div>
    </article>
  );
}
