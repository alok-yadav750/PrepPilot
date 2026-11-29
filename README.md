# PrepPilot

**Your Personal Academic Command Center.**

PrepPilot is a student productivity platform built with the MERN stack. It helps college students and exam aspirants manage subjects, tasks, study schedules, revision plans and focus time, all in one place.

## Features

- **Authentication**: register, login, JWT, bcrypt password hashing, protected routes, user-specific data
- **Dashboard**: task counts, today's schedule, upcoming deadlines, study hours, weekly productivity, streak, subject progress
- **Subjects**: create/edit/delete, colours, topics, completion percentage
- **Smart tasks**: priority, due date, estimated/actual time, status, category, search, filter, sort, overdue detection
- **Study planner**: weekly calendar, schedule and reschedule sessions, planned vs actual time
- **Smart revision tracker**: spaced revision (default 1, 3, 7, 14, 30 days, configurable), postpone tracking, history, mastered topics
- **Focus mode**: custom timer, pause/reset, auto-saved sessions, history, total focus time
- **Analytics**: daily hours, weekly productivity, task status, subject progress, revision stats (all from real data)
- **Achievements**: unlock automatically from real activity
- **Extras**: dark/light theme, notification centre, responsive sidebar, loading and empty states, delete confirmations

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS 3, React Router, Axios, Context API, Recharts, Lucide |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, express-validator |

## Project structure

```
preppilot/
├── server/
│   ├── config/          database connection
│   ├── models/          User, Subject, Task, StudySession, Revision, Achievement
│   ├── controllers/     business logic
│   ├── routes/          URL -> controller mapping + validation
│   ├── middleware/      auth, error handling, validation
│   ├── utils/           token, streak, achievements, date helpers
│   └── server.js
└── client/
    └── src/
        ├── api/         axios instance
        ├── context/     Auth and Toast state
        ├── components/  Layout, ProtectedRoute, shared UI
        └── pages/       Dashboard, Tasks, Subjects, Planner, Revision, Focus, Analytics, Achievements, Profile
```

## Run locally

### 1. Backend
```bash
cd server
npm install
cp .env.example .env      # then fill in the values
npm run dev
```
`.env` values:
```
PORT=5000
MONGO_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<long random string>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
TZ_OFFSET_MINUTES=330
```
Open http://localhost:5000/api/health to check.

### 2. Frontend
```bash
cd client
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173.

## API overview

All routes except `/api/auth/register`, `/api/auth/login` and `/api/health` need the header `Authorization: Bearer <token>`.

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me` |
| Subjects | `GET/POST /api/subjects`, `GET/PUT/DELETE /api/subjects/:id`, `POST /api/subjects/:id/topics`, `PATCH/DELETE /api/subjects/:id/topics/:topicId` |
| Tasks | `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/:id` (query: `search`, `status`, `priority`, `subject`, `sortBy`, `order`) |
| Sessions | `GET/POST /api/sessions`, `PUT/DELETE /api/sessions/:id` (query: `from`, `to`, `type`, `status`, `limit`) |
| Revisions | `GET/POST /api/revisions`, `POST /api/revisions/:id/complete`, `POST /api/revisions/:id/postpone`, `DELETE /api/revisions/:id` |
| Insights | `GET /api/dashboard`, `GET /api/analytics`, `GET /api/achievements`, `GET /api/notifications` |

## Security

- Passwords are hashed with bcrypt and never returned by the API.
- JWT secret and database URL live only in environment variables.
- Every query is filtered by the logged-in user's id, so one user can never read or change another user's data.
- Request bodies are validated with express-validator, and errors go through one central handler.

## Deployment

### Database: MongoDB Atlas
Create a free M0 cluster, add a database user, and under Network Access allow `0.0.0.0/0` (needed for Render). Copy the connection string.

### Backend: Render
1. Push the project to GitHub.
2. Render > New > **Web Service** > select the repo.
3. Root Directory: `server`, Build Command: `npm install`, Start Command: `npm start`.
4. Environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `TZ_OFFSET_MINUTES`, and `CLIENT_URL` (your Vercel URL, with no trailing slash).
5. Deploy and note the URL, for example `https://preppilot-api.onrender.com`.

The free Render plan sleeps after inactivity, so the first request can take about 30 seconds.

### Frontend: Vercel
1. Vercel > Add New > **Project** > select the repo.
2. Root Directory: `client`, Framework: Vite.
3. Environment variable: `VITE_API_URL=https://preppilot-api.onrender.com/api`
4. Deploy. `vercel.json` already handles page refresh on routes like `/tasks`.
5. Copy the Vercel URL back into `CLIENT_URL` on Render and redeploy the backend.
