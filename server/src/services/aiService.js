import { env } from '../config/env.js';
import { AppError } from '../middleware/error.js';

/**
 * Breaks a task into a description and 3-7 actionable steps.
 * - With ANTHROPIC_API_KEY set: calls the Anthropic Messages API.
 * - Without it: returns a deterministic MOCK result (source: "mock") so the app works offline.
 */
export async function breakdownTask({ title, description }) {
  return env.aiKey ? callClaude({ title, description }) : mock({ title, description });
}

function mock({ title, description }) {
  const t = title.trim();
  return {
    source: 'mock',
    description: description?.trim() || `Complete "${t}": clarify the goal, do the work in small steps, then review the result and close it out.`,
    steps: [`Define what "done" looks like for ${t}`, 'List what you need (info, people, tools)', 'Do the first small, concrete piece', 'Finish the remaining work in focused blocks', 'Review the result and fix gaps', 'Mark the task complete and note follow-ups'],
  };
}

async function callClaude({ title, description }) {
  const prompt = `Task title: ${title}\nExisting notes: ${description || '(none)'}\n\nReturn ONLY JSON: {"description": string (max 300 chars), "steps": string[] (3-7 short, actionable steps)}.`;
  let res;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.aiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: env.aiModel, max_tokens: 600, messages: [{ role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(20000),
    });
  } catch { throw new AppError(504, 'The AI service did not respond in time. Try again'); }
  if (!res.ok) throw new AppError(502, `The AI service returned an error (${res.status})`);
  try {
    const data = await res.json();
    const text = data.content.map((c) => c.text || '').join('').replace(/```json|```/g, '').trim();
    const out = JSON.parse(text);
    if (typeof out.description !== 'string' || !Array.isArray(out.steps)) throw new Error('shape');
    return { source: 'claude', description: out.description.slice(0, 2000), steps: out.steps.slice(0, 7).map(String) };
  } catch { throw new AppError(502, 'The AI service returned an unreadable answer. Try again'); }
}
