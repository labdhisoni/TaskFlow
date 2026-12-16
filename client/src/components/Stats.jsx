export default function Stats({ stats }) {
  if (!stats) return <section className="panel stats muted">Loading statistics…</section>;
  const items = [['Total', stats.total], ['To do', stats.todo], ['In progress', stats['in-progress']], ['Done', stats.done], ['Overdue', stats.overdue, stats.overdue > 0]];
  const max = Math.max(1, ...stats.categories.map((c) => c.count));
  return (
    <section className="panel stats" aria-label="Task statistics">
      <div className="kpis">
        {items.map(([label, n, warn]) => (<div key={label} className={warn ? 'kpi warn' : 'kpi'}><b>{n}</b><span>{label}</span></div>))}
      </div>
      <div className="progress-wrap">
        <div className="row between"><span>Overall progress</span><b>{stats.completion}%</b></div>
        <div className="bar" role="progressbar" aria-valuenow={stats.completion} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${stats.completion}%` }} /></div>
        {stats.categories.length > 0 && (
          <ul className="cats">{stats.categories.map((c) => (
            <li key={c.name}><span>{c.name}</span><div className="bar thin"><i style={{ width: `${(c.count / max) * 100}%` }} /></div><b>{c.count}</b></li>))}</ul>
        )}
      </div>
    </section>
  );
}
