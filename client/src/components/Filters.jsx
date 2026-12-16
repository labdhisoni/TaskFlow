export default function Filters({ filters, onChange, categories }) {
  const sel = (k, opts, label) => (
    <select aria-label={label} value={filters[k]} onChange={(e) => onChange({ [k]: e.target.value })}>
      {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
  return (
    <div className="filters">
      <input type="search" placeholder="Search tasks" aria-label="Search tasks" value={filters.q} onChange={(e) => onChange({ q: e.target.value })} />
      {sel('status', [['', 'Any status'], ['todo', 'To do'], ['in-progress', 'In progress'], ['done', 'Done']], 'Filter by status')}
      {sel('priority', [['', 'Any priority'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']], 'Filter by priority')}
      {sel('category', [['', 'Any category'], ...categories.map((c) => [c.name, c.name])], 'Filter by category')}
      {sel('sort', [['createdAt', 'Newest'], ['deadline', 'Deadline'], ['priority', 'Priority'], ['title', 'Title']], 'Sort by')}
      <button className="btn" onClick={() => onChange({ order: filters.order === 'asc' ? 'desc' : 'asc' })} aria-label="Toggle sort direction">{filters.order === 'asc' ? 'Ascending' : 'Descending'}</button>
    </div>
  );
}
