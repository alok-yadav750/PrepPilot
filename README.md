# PrepPilot

# PrepPilot — Personal Academic Command Center

> A full-stack student productivity platform to plan study sessions, manage academic tasks, track subject progress, revise topics systematically, and measure productivity.

<p align="center">

**[🚀 Live Demo](https://prep-pilot-2026.vercel.app) · [💻 GitHub Repository](https://github.com/alok-yadav750/PrepPilot) · [⚙️ Backend API](https://preppilot-vwuc.onrender.com/api/health)**

</p>

---

## Overview

PrepPilot is a full-stack academic productivity application built using the MERN stack. It is designed for college students and competitive-exam aspirants who need to manage multiple subjects, assignments, study schedules, revisions, and focused study sessions in one place.

Unlike a traditional to-do list, PrepPilot connects academic tasks with subjects, topics, scheduled study sessions, revision cycles, and productivity analytics. It helps students not only plan what to study, but also track what they actually complete and identify areas that need improvement.

## Why PrepPilot?

Traditional task managers focus primarily on tasks and deadlines. PrepPilot is designed around the complete study workflow:

- **Plan:** Organize subjects, topics, tasks, and weekly study schedules.
- **Execute:** Track focused study sessions and actual time spent.
- **Revise:** Schedule revisions using configurable spaced-repetition intervals.
- **Measure:** Monitor subject progress, productivity, study hours, and consistency.
- **Improve:** Use analytics and achievements to understand study habits and maintain motivation.

## Features

### 📊 Academic Dashboard
- Overview of pending, completed, and overdue tasks.
- Today's scheduled study sessions.
- Upcoming deadlines.
- Study-hour summaries and productivity trends.
- Subject progress and streak tracking.

### 📚 Subject & Topic Management
- Create, edit, and delete subjects.
- Organize subjects into individual topics.
- Assign subject colors for visual organization.
- Track topic completion and overall subject progress.

### ✅ Task Management
- Create academic tasks with priorities and due dates.
- Associate tasks with subjects.
- Track pending, in-progress, and completed tasks.
- Record estimated and actual completion time.
- Search, filter, and sort tasks.
- Identify overdue tasks.

### 🗓️ Study Planner
- Weekly calendar-based planning.
- Schedule study sessions by subject and topic.
- Reschedule sessions as priorities change.
- Compare planned study time with actual time spent.

### 🔄 Smart Revision Tracker
- Configurable spaced-revision intervals.
- Default revision intervals: 1, 3, 7, 14, and 30 days.
- Track completed and postponed revisions.
- Maintain revision history.
- Identify mastered topics.

### ⏱️ Focus Mode
- Customizable focus timer.
- Pause and reset controls.
- Automatically save study sessions.
- Track focus-session history and cumulative study time.

### 📈 Analytics & Achievements
- Daily study-hour tracking.
- Weekly productivity insights.
- Task completion statistics.
- Subject-wise progress.
- Revision analytics.
- Automatically unlock achievements based on user activity.

### ✨ Additional Features
- Dark and light themes.
- Notification center.
- Responsive application layout.
- Loading and empty states.
- Confirmation before destructive actions.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Routing | React Router |
| API communication | Axios |
| State management | Context API |
| Charts & Analytics | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | express-validator |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

---

## Architecture

PrepPilot follows a client-server architecture with a REST API.

```mermaid
flowchart TD
    A[User] --> B[React Frontend - Vercel]
    B --> C[Axios API Client]
    C --> D[Express REST API - Render]
    D --> E[Authentication Middleware]
    E --> F[Controllers and Business Logic]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
```

### Application Flow

1. The user interacts with the React frontend.
2. Axios sends HTTP requests to the Express backend.
3. Authentication middleware validates the JWT for protected endpoints.
4. Controllers handle application logic and data operations.
5. Mongoose interacts with MongoDB Atlas.
6. The backend returns JSON responses to the frontend.
7. React updates the interface based on the response.

---

## Project Structure

```text
PrepPilot/
│
├── client/
│   ├── src/
│   │   ├── api/          # Axios API configuration
│   │   ├── context/      # Authentication and toast state
│   │   ├── components/   # Reusable UI and protected layouts
│   │   └── pages/        # Application pages
│   │
│   ├── public/
│   └── package.json
│
├── server/
│   ├── config/           # Database configuration
│   ├── models/           # MongoDB/Mongoose models
│   ├── controllers/      # Business logic
│   ├── routes/           # API routes and validation
│   ├── middleware/       # Authentication and error handling
│   ├── utils/            # Tokens, streaks, achievements, helpers
│   └── server.js
│
├── .gitignore
├── README.md
└── HINGLISH_GUIDE.md
```

---

## Security & Backend Engineering

- JWT-based authentication and protected routes.
- Password hashing using bcryptjs.
- User-specific database queries to isolate personal data.
- Request validation using express-validator.
- Centralized error-handling middleware.
- Sensitive configuration managed through environment variables.
- Authentication tokens attached to protected API requests through Axios interceptors.

---

## API Overview

All protected endpoints require:

```http
Authorization: Bearer <JWT_TOKEN>
```

| Module | Endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me` |
| Subjects | `GET/POST /api/subjects`, `GET/PUT/DELETE /api/subjects/:id` |
| Topics | `POST /api/subjects/:id/topics`, `PATCH/DELETE /api/subjects/:id/topics/:topicId` |
| Tasks | `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/:id` |
| Study Sessions | `GET/POST /api/sessions`, `PUT/DELETE /api/sessions/:id` |
| Revisions | `GET/POST /api/revisions`, complete, postpone, and delete revision operations |
| Dashboard | `GET /api/dashboard` |
| Analytics | `GET /api/analytics` |
| Achievements | `GET /api/achievements` |
| Notifications | `GET /api/notifications` |

---

## Getting Started Locally

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB installation
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/alok-yadav750/PrepPilot.git

cd PrepPilot
```

### 2. Setup Backend

```bash
cd server

npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
TZ_OFFSET_MINUTES=330
```

Start the backend:

```bash
npm run dev
```

Backend health check:

[http://localhost:5000/api/health](http://localhost:5000/api/health)

### 3. Setup Frontend

Open a new terminal:

```bash
cd client

npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

[http://localhost:5173](http://localhost:5173)

---

## Deployment

PrepPilot is deployed using a cloud-based frontend, backend, and database architecture.

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas |

### Frontend

The React application is deployed on Vercel.

**Live Application:**  
https://prep-pilot-2026.vercel.app

### Backend

The Express API is deployed on Render.

**Backend Health Check:**  
https://preppilot-vwuc.onrender.com/api/health

### Database

MongoDB Atlas provides cloud database storage for application users and their academic data.

### Deployment Configuration

- Frontend root directory: `client`
- Backend root directory: `server`
- Frontend build command: `npm run build`
- Frontend output directory: `dist`
- Backend start command: `npm start`
- Frontend environment variable: `VITE_API_URL`
- Backend environment variable: `CLIENT_URL`

> The free Render instance may spin down after inactivity, so the first API request can take longer while the service starts.

---

## What I Learned Building PrepPilot

- Building a full-stack application using React, Node.js, Express, and MongoDB.
- Designing and connecting REST APIs to frontend components.
- Implementing JWT authentication and protected routes.
- Managing user-specific data with MongoDB and Mongoose.
- Handling asynchronous API requests and errors using Axios.
- Organizing a project into reusable frontend components and backend modules.
- Deploying and configuring a full-stack application across Vercel, Render, and MongoDB Atlas.
- Troubleshooting production issues such as CORS, environment variables, API connectivity, and deployment configuration.

---

## Future Improvements

- AI-powered personalized study recommendations.
- Automatic study-plan generation based on deadlines and available time.
- Calendar integration.
- Enhanced revision recommendations based on topic performance.
- Exportable productivity and academic progress reports.

---

## Author

**Alok Yadav**

Information Technology Student | Full-Stack Developer | MERN Stack

**Project:** PrepPilot — Personal Academic Command Center

[GitHub Repository](https://github.com/alok-yadav750/PrepPilot) · [Live Demo](https://prep-pilot-2026.vercel.app)

---

*Built to make studying more organized, measurable, and consistent.*
