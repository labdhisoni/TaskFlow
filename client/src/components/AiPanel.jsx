import { useState } from 'react';
import { api } from '../api.js';

export default function AiPanel({ title, description, onUseDescription, onUseSteps }) {
  const [state, setState] = useState('idle'); // idle | loading | ready | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function run() {
    setState('loading'); setError('');
    try { setResult(await api.post('/ai/breakdown', { title, description })); setState('ready'); }
    catch (e) { setError(e.message); setState('error'); }
  }
  return (
    <div className="ai">
      <div className="row between wrap">
        <b>AI assistant</b>
        <button type="button" className="btn sm" onClick={run} disabled={state === 'loading' || title.trim().length < 3}>
          {state === 'loading' ? 'Thinking…' : result ? 'Regenerate' : 'Suggest description and steps'}
        </button>
      </div>
      {title.trim().length < 3 && <small className="muted">Add a title first and the assistant will suggest a description and steps.</small>}
      {state === 'error' && <p className="error" role="alert">{error} <button type="button" className="link" onClick={run}>Retry</button></p>}
      {state === 'ready' && result && (
        <div className="ai-out">
          {result.source === 'mock' && <small className="muted">Demo suggestions (no AI key configured).</small>}
          <p>{result.description}</p>
          <ol>{result.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <div className="row gap">
            <button type="button" className="btn sm" onClick={() => onUseDescription(result.description)}>Use description</button>
            <button type="button" className="btn sm" onClick={() => onUseSteps(result.steps)}>Add steps to checklist</button>
          </div>
        </div>
      )}
    </div>
  );
}
