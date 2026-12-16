# TaskFlow: AI-Powered Task & Productivity Manager

A full-stack task manager. Users register, manage tasks (priority, status, deadline, category), search/filter/sort them, see progress statistics, and use an AI assistant to write a task description and break the task into steps.

**SyncSaS Technologies GitHub organization:** The link was not provided with the assignment. I will add it here as soon as it is shared.

## Features
- Register / login with JWT auth; passwords hashed with bcrypt
- Task CRUD with priority, status, deadline, category and a step checklist
- Search, filter (status, priority, category), sort (newest, deadline, priority, title), pagination
- Statistics: totals per status, overdue count, completion %, top categories
- AI assistant: suggests a description and 3-7 steps; steps can be added to the task checklist
- Loading, empty and error states throughout; responsive and dark-mode aware

## Tech stack
React 18 + Vite | Node.js + Express | MongoDB + Mongoose | Zod validation | Helmet, CORS, rate limiting

## Setup
Requirements: Node 18+, a MongoDB instance (local or Atlas).
```bash
# 1. API
cd server && cp .env.example .env     # then edit .env
npm install && npm run dev            # http://localhost:5001
# 2. Client (new terminal)
cd client && npm install && npm run dev   # http://localhost:5173
```
### Environment variables (`server/.env`)
| Name | Purpose |
|---|---|
| `PORT` | API port (default 5001) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_ORIGIN` | Allowed CORS origin |
| `ANTHROPIC_API_KEY` | Optional. Empty = mock AI service |
| `AI_MODEL` | Model name used when a key is set |

Client: `VITE_API_URL` is only needed when the API is on another origin (production). In dev, Vite proxies `/api`.

## Architecture
```
client/src  api.js (fetch wrapper) | pages/ (AuthPage, Dashboard) | components/ (Stats, Filters, TaskCard, TaskForm, AiPanel)
server/src  app.js | routes/ (auth, tasks, ai) | models/ (User, Task) | middleware/ (auth, error) | services/aiService.js
```
Request flow: React -> `/api/*` -> rate limit -> `requireAuth` (JWT) -> Zod validation -> Mongoose -> JSON. Errors go through one central handler that returns `{ message, errors? }`.

### Technical decisions
- **Ownership:** each Task has a `user` ref; every query filters by `req.userId`, so users cannot read or edit others' tasks (a foreign id returns 404).
- **Validation:** Zod schemas at the route boundary; `PATCH` uses a partial schema and only `$set`s whitelisted fields (no mass assignment).
- **AI service isolation:** `aiService.js` hides the provider. With `ANTHROPIC_API_KEY` it calls the Anthropic Messages API (20s timeout, JSON-only prompt, response shape checked). Without it, a **deterministic mock** returns generic steps and the UI labels them as demo suggestions. The AI route is rate limited (20/min).
- **Steps as embedded subtasks:** they are always read with their task and never queried alone, so embedding avoids a second collection.
- **State:** plain React state, no global store; the dashboard owns filters and data and passes callbacks down.
- **Token storage:** `localStorage` for simplicity. An httpOnly cookie would be safer in production.

## Database schema
**User:** `name`, `email` (unique), `password` (hash, `select:false`), timestamps.
**Task:** `user` (ref User, indexed), `title` (<=120), `description` (<=2000), `status` (`todo|in-progress|done`), `priority` (`low|medium|high`), `category`, `deadline` (Date|null), `subtasks[{title, done}]`, timestamps. Index: `{user, status, deadline}`.

## API
All `/api/tasks` and `/api/ai` routes need `Authorization: Bearer <token>`.
| Method | Path | Description |
|---|---|---|
| POST | `/api/auth/register` | `{name, email, password}` -> `{token, user}` |
| POST | `/api/auth/login` | `{email, password}` -> `{token, user}` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | Query: `q, status, priority, category, sort, order, page, limit` -> `{tasks, total, page, pages}` |
| GET | `/api/tasks/stats` | `{total, todo, in-progress, done, overdue, completion, categories}` |
| POST | `/api/tasks` | Create task |
| GET/PATCH/DELETE | `/api/tasks/:id` | Read / partial update / delete |
| POST | `/api/ai/breakdown` | `{title, description?}` -> `{source, description, steps[]}` |

Errors: 400 validation, 401 unauthenticated, 404 not found, 409 duplicate email, 429 rate limited, 502/504 AI provider problems.

## AI tools and APIs used
- Anthropic Messages API (optional, runtime feature) or the built-in mock service.
- AI coding assistance (Claude) was used during development, as the assignment permits.

## Independence confirmation
I confirm that this submission is my own independently implemented work. I used AI tools as permitted, and I have reviewed the code and can explain how it works.

## Screenshots
Add screenshots or a screen recording to `docs/` and link them here.

## Screenshots
**Login**

![Login](<img width="1440" height="900" alt="login" src="https://github.com/user-attachments/assets/986d3bee-2c69-412a-93ba-b0c7d5e5371a" />
)

**Dashboard with statistics and progress**

![Dashboard](<img width="1440" height="900" alt="dashboard" src="https://github.com/user-attachments/assets/7a09322b-36c4-413d-b7d8-27865f5aad17" />
)
![Dashboard](<img width="1440" height="900" alt="updated_dashboard" src="https://github.com/user-attachments/assets/2c2c47db-3ab2-4a9c-814c-9e36e84b038a" />
)
**AI assistant suggesting a description and steps**

![AI suggestions](<img width="1440" height="900" alt="ai" src="https://github.com/user-attachments/assets/7982d2c0-9941-4001-9b44-edbea7c5f550" />
)

**Search, filters and sorting**

![Filters](<img width="1440" height="900" alt="filters" src="https://github.com/user-attachments/assets/2d19ba3e-379f-4f03-8cc4-fb922bf3d94f" />
)
