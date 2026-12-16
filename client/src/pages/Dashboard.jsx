import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import Stats from '../components/Stats.jsx';
import Filters from '../components/Filters.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';

const DEFAULTS = { q: '', status: '', priority: '', category: '', sort: 'createdAt', order: 'desc', page: 1 };

export default function Dashboard({ user, onLogout }) {
  const [filters, setFilters] = useState(DEFAULTS);
  const [data, setData] = useState({ tasks: [], total: 0, pages: 1 });
  const [stats, setStats] = useState(null);
  const [state, setState] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // null | {} (new) | task

  const load = useCallback(async () => {
    setState('loading');
    try {
      const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v !== '')).toString();
      const [list, st] = await Promise.all([api.get(`/tasks?${qs}`), api.get('/tasks/stats')]);
      setData(list); setStats(st); setState('ready');
    } catch (e) { setError(e.message); setState('error'); }
  }, [filters]);

  useEffect(() => { const t = setTimeout(load, filters.q ? 300 : 0); return () => clearTimeout(t); }, [load]);

  const change = (patch) => setFilters((f) => ({ ...f, ...patch, page: patch.page ?? 1 }));
  async function save(task, body) {
    if (task._id) await api.patch(`/tasks/${task._id}`, body); else await api.post('/tasks', body);
    setEditing(null); load();
  }
  const update = async (task, body) => { try { await api.patch(`/tasks/${task._id}`, body); load(); } catch (e) { setError(e.message); setState('error'); } };
  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try { await api.del(`/tasks/${task._id}`); load(); } catch (e) { setError(e.message); setState('error'); }
  };
  const filtered = Object.keys(DEFAULTS).some((k) => !['sort', 'order', 'page'].includes(k) && filters[k]);

  return (
    <div className="shell">
      <header className="top">
        <h1>TaskFlow</h1>
        <div className="row"><span className="muted hide-sm">{user.name}</span>
          <button className="btn" onClick={onLogout}>Sign out</button></div>
      </header>
      <Stats stats={stats} />
      <div className="row between wrap">
        <Filters filters={filters} onChange={change} categories={stats?.categories || []} />
        <button className="btn primary" onClick={() => setEditing({})}>New task</button>
      </div>

      {state === 'error' && (<div className="panel error" role="alert">{error} <button className="link" onClick={load}>Try again</button></div>)}
      {state === 'loading' && <p className="muted">Loading tasks…</p>}
      {state === 'ready' && data.tasks.length === 0 && (
        <div className="panel empty">
          <p>{filtered ? 'No tasks match these filters.' : 'You have no tasks yet.'}</p>
          {filtered ? <button className="btn" onClick={() => setFilters(DEFAULTS)}>Clear filters</button>
            : <button className="btn primary" onClick={() => setEditing({})}>Create your first task</button>}
        </div>
      )}
      <div className="grid">
        {data.tasks.map((t) => (<TaskCard key={t._id} task={t} onEdit={() => setEditing(t)} onDelete={() => remove(t)} onUpdate={(b) => update(t, b)} />))}
      </div>
      {data.pages > 1 && (
        <div className="row center-row">
          <button className="btn" disabled={filters.page <= 1} onClick={() => change({ page: filters.page - 1 })}>Previous</button>
          <span className="muted">Page {filters.page} of {data.pages}</span>
          <button className="btn" disabled={filters.page >= data.pages} onClick={() => change({ page: filters.page + 1 })}>Next</button>
        </div>
      )}
      {editing && <TaskForm task={editing} onSave={(body) => save(editing, body)} onClose={() => setEditing(null)} />}
    </div>
  );
}
