# HireHive — Job Board Platform

A full-featured job board where employers post jobs and seekers browse, filter, and apply. Built with Django REST Framework + React 18.

---

## Tech Stack

**Backend:** Python 3.11, Django 4.2, Django REST Framework, Simple JWT, PostgreSQL  
**Frontend:** React 18, React Router v6, Axios  
**Dev tools:** Git, python-dotenv, django-cors-headers

---

## Features

- ✅ JWT authentication (register / login / token refresh)
- ✅ Dual roles — **Employer** and **Job Seeker**
- ✅ Full CRUD on job listings (employer-owned)
- ✅ Advanced filtering — job type, location, experience, remote
- ✅ Full-text job search
- ✅ One-click application with cover letter + resume upload
- ✅ Application status tracker (7 stages from Pending → Hired)
- ✅ Employer dashboard with applicant management
- ✅ Save / unsave jobs (seekers)
- ✅ Employer notes per applicant
- ✅ Protected routes on both frontend and backend
- ✅ Responsive dark UI

---

## Project Structure

```
jobboard/
├── backend/               # Django REST API
│   ├── accounts/          # Custom user model, auth endpoints
│   ├── jobs/              # Job, Application, SavedJob models + viewsets
│   ├── config/            # Django settings, URL routing
│   ├── tests/             # pytest test suite (12 tests)
│   ├── requirements.txt
│   └── .env.example
└── frontend/              # React app
    ├── src/
    │   ├── pages/         # HomePage, JobsPage, JobDetailPage, …
    │   ├── components/    # JobCard, Navbar, ProtectedRoute
    │   ├── context/       # AuthContext (JWT state)
    │   └── services/      # api.js — Axios + auto-refresh interceptor
    └── .env.example
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register/` | — | Create employer or seeker account |
| POST | `/api/auth/login/` | — | JWT login, returns access + refresh tokens |
| POST | `/api/auth/token/refresh/` | — | Refresh access token |
| GET/PATCH | `/api/auth/profile/` | ✓ | Get/update own profile |
| GET | `/api/jobs/` | — | List jobs (filter: job_type, location, experience_level, is_remote, search) |
| POST | `/api/jobs/` | Employer | Create job listing |
| GET | `/api/jobs/{id}/` | — | Job detail (increments view count) |
| PATCH | `/api/jobs/{id}/` | Owner | Update job |
| DELETE | `/api/jobs/{id}/` | Owner | Delete job |
| GET | `/api/jobs/my_jobs/` | Employer | All own postings |
| POST | `/api/jobs/{id}/save_job/` | Seeker | Toggle save/unsave |
| GET | `/api/jobs/saved/` | Seeker | Saved jobs list |
| GET | `/api/applications/` | ✓ | Own applications (seeker) or received (employer) |
| POST | `/api/applications/` | Seeker | Apply to a job |
| PATCH | `/api/applications/{id}/` | Participant | Update status / notes |
| GET | `/api/applications/for_job/?job_id=X` | Employer | All apps for a job |

---

## Setup

### Prerequisites
- Python 3.11+
- Node 18+
- PostgreSQL 14+

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # fill in your DB credentials
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

App runs at **http://localhost:3000**, API at **http://localhost:8000**.

---

## Running Tests

```bash
cd backend
pytest tests/ -v
```

Expected: **12 tests passing** across auth and jobs modules.

---

## Screenshots

_See `/screenshots` folder or the demo video linked in submission._

---

## Commit Strategy

Each feature was committed independently:
- `feat: custom user model with employer/seeker roles`
- `feat: job CRUD viewsets with permissions`
- `feat: JWT auth endpoints + token refresh interceptor`
- `feat: application flow with status tracking`
- `feat: React frontend — navbar, routing, auth context`
- `feat: job listings page with sidebar filters`
- `feat: employer dashboard + post job form`
- `feat: save/unsave jobs + seeker applications tracker`
- `test: pytest suite for auth and jobs (12 tests)`
- `docs: README with setup instructions and API reference`
