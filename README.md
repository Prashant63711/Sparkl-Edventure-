# ⚡ Sparkl Edventure — Quiz Management System

A full-stack, dual-interface web application built with **Django + DRF** (backend) and **React** (frontend) on top of a **MySQL** database.

| Portal | Who Uses It | Default URL |
|---|---|---|
| **CMS Portal** | Internal teams — create & manage quizzes | `http://localhost:5173/cms/login` |
| **Student Portal** | Participants — take timed tests | `http://localhost:5173/student/login` |

---

## 📋 Table of Contents

1. [Tech Stack](#tech-stack)
2. [Architecture](#architecture)
3. [Setup Instructions](#setup-instructions)
4. [Sample Data](#sample-data)
5. [API Documentation](#api-documentation)
6. [Database Schema](#database-schema)
7. [Assumptions Made](#assumptions-made)
8. [Production Checklist](#production-checklist)

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Django 4.2, Django REST Framework 3.15 |
| Auth | `djangorestframework-simplejwt` 5.3 with custom role claims |
| Database | MySQL 8.x via `pymysql` |
| Frontend | React 18, Vite 6, React Router 6 |
| HTTP Client | Axios with JWT interceptors |
| Styling | Vanilla CSS (dark glassmorphism design system) |

---

## 🏗 Architecture

```
sparkl_quiz_system/
├── backend/                        # Django project root
│   ├── manage.py
│   ├── requirements.txt
│   ├── seed_data.py                # One-time sample data loader
│   ├── create_db.py                # One-time MySQL database creator
│   ├── .env                        # Environment variables (fill in DB_PASSWORD)
│   ├── .env.example                # Environment variable template
│   ├── sparkl/                     # Django project config
│   │   ├── __init__.py             # pymysql.install_as_MySQLdb() shim
│   │   ├── settings.py
│   │   └── urls.py
│   └── apps/
│       ├── accounts/               # CMSUser & Student models + JWT auth
│       ├── questions/              # Question master bank CRUD
│       └── quizzes/                # Quiz creation, attempts, results
│           ├── cms_views.py        # CMS-facing APIs
│           └── student_views.py    # Student-facing APIs
└── frontend/                       # React + Vite SPA
    ├── .env                        # VITE_API_URL
    └── src/
        ├── api/index.js            # All Axios API calls
        ├── contexts/AuthContext.jsx
        ├── components/             # Sidebar, TopNav, ProtectedRoute, Loader
        ├── pages/cms/              # CMS screens (login, quiz list, step 1 & 2, report, questions)
        └── pages/student/          # Student screens (login, register, dashboard, test, result)
```

---

## 🚀 Setup Instructions

### Prerequisites

- Python **3.10+**
- Node.js **18+** and npm
- MySQL **8.x** (running locally or on a remote host)

---

### Step 1 — Clone / Open the Project

```
sparkl_quiz_system/
├── backend/
└── frontend/
```

---

### Step 2 — Create the MySQL Database

Log in to MySQL and run:

```sql
CREATE DATABASE sparkl_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or use the helper script (after backend setup):

```powershell
.\venv\Scripts\python.exe create_db.py
```

---

### Step 3 — Backend Setup (Django)

```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate it (Windows PowerShell)
.\venv\Scripts\Activate.ps1
# OR (Windows CMD)
venv\Scripts\activate.bat

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
copy .env.example .env
# Open .env and set your MySQL password:
#   DB_PASSWORD=your_actual_mysql_password
```

**Edit `backend/.env`:**

```ini
SECRET_KEY=sparkl-dev-secret-key-change-in-production-12345
DEBUG=True

DB_NAME=sparkl_db
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE      ← change this
DB_HOST=localhost
DB_PORT=3306

ACCESS_TOKEN_LIFETIME=3600
REFRESH_TOKEN_LIFETIME=86400

ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

```powershell
# Create all database tables
.\venv\Scripts\python.exe manage.py makemigrations accounts questions quizzes
.\venv\Scripts\python.exe manage.py migrate

# Load sample data (creates admin user + test quiz + questions)
.\venv\Scripts\python.exe seed_data.py

# Start the development server
.\venv\Scripts\python.exe manage.py runserver
```

Backend runs at: **http://localhost:8000**

> ⚠️ **Important (Windows):** Always use `.\venv\Scripts\python.exe` rather than plain `python`
> to ensure the correct virtual environment is used.

---

### Step 4 — Frontend Setup (React)

Open a **new terminal** window:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

### Step 5 — Open the App

| Portal | URL | Credentials (from seed) |
|---|---|---|
| CMS Login | http://localhost:5173/cms/login | `admin` / `admin123` |
| Student Login | http://localhost:5173/student/login | `student1` / `student123` |
| Django Admin | http://localhost:8000/admin | (superuser you created) |

---

## 🗃 Sample Data

Running `seed_data.py` creates the following data automatically.

### CMS Admin

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |
| Email | admin@sparkl.com |

### Sample Student

| Field | Value |
|---|---|
| Username | `student1` |
| Password | `student123` |
| Email | student1@sparkl.com |

### 10 Sample Questions

| # | Question | Correct |
|---|---|---|
| 1 | What is 2 + 2? | B (4) |
| 2 | Which planet is closest to the Sun? | C (Mercury) |
| 3 | What is the capital of France? | D (Paris) |
| 4 | Which data structure uses LIFO? | B (Stack) |
| 5 | What does HTTP stand for? | A (HyperText Transfer Protocol) |
| 6 | Which keyword defines a function in Python? | C (def) |
| 7 | Time complexity of Binary Search? | C (O(log n)) |
| 8 | Which is NOT a JavaScript data type? | C (Integer) |
| 9 | What does SQL stand for? | A (Structured Query Language) |
| 10 | Which HTML tag creates a hyperlink? | B (\<a\>) |

### 1 Published Quiz

**"General Knowledge Quiz"** — 5 questions, 6 total marks, 15 minutes, **published** (visible to students).

---

### Recommended Workflow to Test End-to-End

1. **CMS Admin logs in** → creates a quiz (Step 1) → maps questions by QID (Step 2) → publishes it
2. **Student registers** at `/student/register`
3. **Student logs in** → clicks **Start** on a published quiz
4. Takes the timed test, answers questions, submits
5. Views their **score + answer breakdown**
6. **CMS Admin** views the **Quiz Report** to see all student submissions

---

## 📡 API Documentation

**Base URL:** `http://localhost:8000/api`

**Authentication:** All protected endpoints require:
```
Authorization: Bearer <access_token>
```

---

### Authentication Endpoints

#### `POST /auth/cms/login/`
Log in as a CMS admin.

**Request:**
```json
{ "username": "admin", "password": "admin123" }
```

**Response `200`:**
```json
{
  "access": "<jwt_token>",
  "refresh": "<refresh_token>",
  "user": { "id": 1, "username": "admin", "full_name": "Admin User", "email": "admin@sparkl.com" },
  "role": "cms_admin"
}
```

**Error `401`:**
```json
{ "error": "Incorrect username/password." }
```

---

#### `POST /auth/student/login/`
Log in as a student.

**Request / Response:** Same shape as CMS login, `"role": "student"`.

---

#### `POST /auth/student/register/`
Self-register a new student account.

**Request:**
```json
{
  "username": "alice",
  "email": "alice@example.com",
  "full_name": "Alice Smith",
  "password": "mypassword"
}
```

**Response `201`:** Returns tokens + user (same as login).

---

#### `POST /auth/token/refresh/`
Refresh an expired access token.

**Request:**
```json
{ "refresh": "<refresh_token>" }
```
**Response `200`:** `{ "access": "<new_access_token>" }`

---

### CMS Endpoints

> All CMS endpoints require a **CMS Admin JWT** (`role: cms_admin`).

---

#### Question Bank

##### `GET /cms/questions/`
List all questions.

Optional query param: `?brief=true` returns lightweight list (id, text, correct_option, default_marks).

**Response:**
```json
{
  "count": 10,
  "results": [
    {
      "id": 1,
      "question_text": "What is 2+2?",
      "options": { "A": "3", "B": "4", "C": "5", "D": "6" },
      "correct_option": "B",
      "solution_text": "Basic arithmetic.",
      "default_marks": "1.00",
      "created_by_name": "Admin User",
      "created_at": "2026-04-10T17:00:00Z"
    }
  ]
}
```

---

##### `POST /cms/questions/`
Create a question.

**Request:**
```json
{
  "question_text": "What is the speed of light?",
  "options": {
    "A": "3×10⁸ m/s",
    "B": "3×10⁶ m/s",
    "C": "3×10¹⁰ m/s",
    "D": "3×10⁴ m/s"
  },
  "correct_option": "A",
  "solution_text": "The speed of light in vacuum is approximately 3×10⁸ m/s.",
  "default_marks": 2
}
```

**Response `201`:** Full question object.

**Validation rules:**
- `options` must be a JSON object with exactly keys `A`, `B`, `C`, `D`
- `correct_option` must be one of `A`, `B`, `C`, `D`
- All option values must be non-empty strings

---

##### `GET /cms/questions/{id}/` — Retrieve
##### `PATCH /cms/questions/{id}/` — Partial update
##### `DELETE /cms/questions/{id}/` — Delete

---

#### Quiz Management

##### `GET /cms/quizzes/`
List all quizzes.

**Response:**
```json
{
  "count": 2,
  "results": [
    {
      "id": 1,
      "title": "General Knowledge Quiz",
      "description": "...",
      "no_of_questions": 5,
      "total_score": "6.00",
      "duration_minutes": 15,
      "is_published": true,
      "created_by_name": "Admin User",
      "question_count": 5
    }
  ]
}
```

---

##### `POST /cms/quizzes/` — Step 1: Create Quiz Metadata

**Request:**
```json
{
  "title": "JavaScript Fundamentals",
  "description": "Test your JS knowledge",
  "duration_minutes": 30,
  "is_published": false
}
```

**Response `201`:** Quiz object with `id`. Use this `id` for Step 2.

---

##### `POST /cms/quizzes/{id}/questions/` — Step 2: Bulk Map Questions

Replaces all existing question mappings for the quiz atomically.

**Request:**
```json
{
  "mappings": [
    { "order": 1, "question_id": 1, "marks": 1.0 },
    { "order": 2, "question_id": 3, "marks": 2.0 },
    { "order": 3, "question_id": 5, "marks": 1.5 }
  ]
}
```

**Response `200`:**
```json
{
  "quiz_id": 1,
  "no_of_questions": 3,
  "total_score": "4.50",
  "mappings": [
    { "id": 1, "question_id": 1, "question_text": "...", "correct_option": "B", "order": 1, "marks": "1.00" }
  ]
}
```

**Validation rules:**
- `order` values must be unique within the request
- `question_id` values must exist in the Question Bank and be unique
- `marks` must be ≥ 0

---

##### `GET /cms/quizzes/{id}/` — Retrieve quiz + current mappings
##### `PATCH /cms/quizzes/{id}/` — Update quiz metadata
##### `DELETE /cms/quizzes/{id}/` — Delete quiz (cascades to mappings & attempts)
##### `GET /cms/quizzes/{id}/questions/` — Get current question mappings

---

##### `GET /cms/quizzes/{id}/report/`
Participant analytics — all student attempts with per-question answer breakdown.

**Response:**
```json
{
  "quiz_id": 1,
  "quiz_title": "General Knowledge Quiz",
  "total_score": "6.00",
  "participant_count": 2,
  "results": [
    {
      "id": 10,
      "student_id": 1,
      "student_name": "Alice Johnson",
      "student_username": "student1",
      "status": "completed",
      "score": "5.00",
      "started_at": "2026-04-10T18:00:00Z",
      "submitted_at": "2026-04-10T18:10:00Z",
      "answers": [
        {
          "question_id": 1,
          "question_text": "What is 2+2?",
          "options": { "A": "3", "B": "4", "C": "5", "D": "6" },
          "selected_option": "B",
          "correct_option": "B",
          "is_correct": true,
          "marks_awarded": "1.00",
          "solution_text": "Basic arithmetic."
        }
      ]
    }
  ]
}
```

---

### Student Endpoints

> All student endpoints require a **Student JWT** (`role: student`).

---

##### `GET /student/dashboard/`
List all published quizzes with the student's attempt status.

**Response:**
```json
{
  "count": 2,
  "results": [
    {
      "id": 1,
      "title": "General Knowledge Quiz",
      "no_of_questions": 5,
      "total_score": "6.00",
      "duration_minutes": 15,
      "attempt_status": "not_started",   // "not_started" | "in_progress" | "completed"
      "attempt_id": null,
      "score": null
    }
  ]
}
```

**Button logic based on `attempt_status`:**

| Status | Button | Action |
|---|---|---|
| `not_started` | 🚀 **Start** | POST `/student/quizzes/{id}/start/` |
| `in_progress` | ▶ **Resume** | POST `/student/quizzes/{id}/start/` (returns existing attempt) |
| `completed` | 📊 **View Score** | GET `/student/attempts/{id}/result/` |

---

##### `POST /student/quizzes/{quiz_id}/start/`
Start a new attempt or resume an in-progress one (idempotent).

**Response `201` (new):**
```json
{
  "attempt_id": 7,
  "status": "in_progress",
  "time_remaining_seconds": 900,
  "message": "Attempt started. Good luck!"
}
```

**Response `200` (resume):**
```json
{
  "attempt_id": 7,
  "status": "in_progress",
  "time_remaining_seconds": 534,
  "message": "Resuming your saved attempt."
}
```

**Response `409` (already completed):**
```json
{ "error": "You have already completed this quiz.", "attempt_id": 7 }
```

---

##### `GET /student/attempts/{attempt_id}/question/{order}/`
Fetch one question by its display order (1-indexed). **Correct answer is never exposed.**

**Response:**
```json
{
  "mapping_id": 3,
  "order": 2,
  "total_questions": 5,
  "marks": "2.00",
  "question_id": 4,
  "question_text": "Which data structure uses LIFO?",
  "options": { "A": "Queue", "B": "Stack", "C": "Array", "D": "Linked List" },
  "selected_option": "B",
  "time_remaining_seconds": 720
}
```

---

##### `POST /student/attempts/{attempt_id}/answer/`
Save the student's answer for a question and sync the remaining time.

**Request:**
```json
{
  "question_id": 4,
  "selected_option": "B",
  "time_remaining_seconds": 715
}
```
`selected_option` can be `null` to clear a previously saved answer.

**Response `200`:**
```json
{
  "question_id": 4,
  "selected_option": "B",
  "time_remaining_seconds": 715,
  "message": "Answer saved."
}
```

---

##### `POST /student/attempts/{attempt_id}/submit/`
Finalize the test. Grades all answers and records the score. Safe to call multiple times (idempotent).

**Response:**
```json
{
  "attempt_id": 7,
  "status": "completed",
  "score": "5.00",
  "total_score": "6.00",
  "message": "Test submitted successfully!"
}
```

---

##### `GET /student/attempts/{attempt_id}/result/`
Retrieve the full result with per-question answer breakdown (correct/incorrect).

Only available after the attempt is `completed`.

**Response:**
```json
{
  "id": 7,
  "quiz_title": "General Knowledge Quiz",
  "status": "completed",
  "score": "5.00",
  "total_score": "6.00",
  "started_at": "...",
  "submitted_at": "...",
  "answers": [
    {
      "question_id": 1,
      "question_text": "What is 2+2?",
      "options": { "A": "3", "B": "4", "C": "5", "D": "6" },
      "selected_option": "B",
      "correct_option": "B",
      "is_correct": true,
      "marks_awarded": "1.00",
      "solution_text": "Basic arithmetic: 2 + 2 = 4."
    }
  ]
}
```

---

## 🗄 Database Schema

```
┌─────────────┐     ┌───────────────────────┐     ┌───────────────┐
│  cms_users  │     │       quizzes         │     │   questions   │
│─────────────│     │───────────────────────│     │───────────────│
│ id          │──┐  │ id                    │  ┌──│ id            │
│ username    │  │  │ title                 │  │  │ question_text │
│ email       │  │  │ description           │  │  │ options(JSON) │
│ password    │  └─►│ created_by (FK)       │  │  │ correct_option│
│ full_name   │     │ no_of_questions       │  │  │ solution_text │
│ is_active   │     │ total_score           │  │  │ default_marks │
└─────────────┘     │ duration_minutes      │  │  │ created_by(FK)│
                    │ is_published          │  │  └───────────────┘
┌─────────────┐     └─────────┬─────────────┘  │          │
│  students   │               │                │          │
│─────────────│    ┌──────────▼────────────┐   │          │
│ id          │    │  quiz_question_mappings│◄──┘──────────┘
│ username    │    │───────────────────────│
│ email       │    │ id                    │
│ password    │    │ quiz_id (FK)          │
│ full_name   │    │ question_id (FK)      │
│ is_active   │    │ order                 │
└──────┬──────┘    │ marks                 │
       │           └───────────────────────┘
       │
       │    ┌──────────────────────────┐
       └───►│      quiz_attempts       │
            │──────────────────────────│
            │ id                       │
            │ quiz_id (FK)             │
            │ student_id (FK)          │
            │ status (in_progress /    │
            │         completed)       │
            │ score                    │
            │ time_remaining_seconds   │
            │ started_at               │
            │ submitted_at             │
            └───────────┬──────────────┘
                        │
            ┌───────────▼──────────────┐
            │      attempt_answers     │
            │──────────────────────────│
            │ id                       │
            │ attempt_id (FK)          │
            │ question_id (FK)         │
            │ selected_option          │
            │ is_correct               │
            │ marks_awarded            │
            └──────────────────────────┘
```

**Key constraints:**
- `quiz_question_mappings`: `UNIQUE(quiz, question)` and `UNIQUE(quiz, order)`
- `quiz_attempts`: `UNIQUE(quiz, student)` — one attempt per student per quiz
- `attempt_answers`: `UNIQUE(attempt, question)`

---

## 💡 Assumptions Made

### 1. Separate Auth Tables (No `auth.User`)
CMS admins and students are stored in separate database tables (`cms_users`, `students`) rather than using Django's built-in `auth_user` table. This gives a clean role separation and avoids overloading a single user table with role flags.

**Implication:** Django Admin requires a separate `createsuperuser` account. CMS portal users are managed via the `CMSUser` model.

### 2. Custom JWT Token Generation
Because `CMSUser` and `Student` are not Django `auth.User` instances, JWT tokens are generated manually using `RefreshToken()` with custom claims: `user_id`, `user_type`, `username`, `full_name`. Two custom DRF `BaseAuthentication` backends (`CMSJWTAuthentication` and `StudentJWTAuthentication`) validate these tokens and reject cross-portal access.

### 3. Two-Step Quiz Creation
- **Step 1** — Creates the quiz entity (title, duration, published flag). Returns a `quiz_id`.
- **Step 2** — A separate bulk POST **replaces all existing question mappings** for the quiz. This means re-saving Step 2 is a destructive operation that rebuilds the mapping from scratch.

`no_of_questions` and `total_score` on the Quiz record are computed and stored at Step 2 save time.

### 4. Options Format — Fixed A/B/C/D MCQ
All questions use exactly four options with fixed keys `A`, `B`, `C`, `D` stored as a `JSONField`. Only single-choice MCQ is supported. The correct answer is stored as the letter key.

### 5. Client-Side Timer with Server Sync
The countdown timer runs in the browser (`useEffect` + `setInterval`). On every answer save, `time_remaining_seconds` is pushed to the server. When a student resumes a session after closing the browser, the last server-saved value is used to restore the timer — the server does not enforce a wall-clock deadline.

**Auto-submit trigger:** When the frontend timer hits zero, it calls `POST /student/attempts/{id}/submit/` automatically and navigates to the result page.

### 6. One Attempt Per Student Per Quiz
A `UNIQUE(quiz, student)` constraint on `quiz_attempts` enforces one attempt per student per quiz. Calling `/start/` on a completed quiz returns status `409 Conflict`. There is no attempt-reset mechanism.

### 7. Grading at Submission Time (Server-Side)
All grading happens when `POST /submit/` is called. `marks_awarded` per answer is set to the `QuizQuestionMapping.marks` value if the selected option matches `correct_option`, otherwise `0`. Unanswered questions score `0`. The total is summed into `QuizAttempt.score`.

### 8. Student Self-Registration
Students can create their own accounts via `/auth/student/register/`. CMS admin accounts must be created via the Django shell or the `seed_data.py` script — there is no public registration for CMS users.

### 9. pymysql Instead of mysqlclient
The project uses `pymysql` (pure Python) as the MySQL driver instead of `mysqlclient` (C extension). This avoids compiler toolchain requirements on Windows. `pymysql.install_as_MySQLdb()` is called in `sparkl/__init__.py` to register it as the `MySQLdb` shim for Django's MySQL backend.

### 10. Token Storage in localStorage
JWT tokens are stored in browser `localStorage` for simplicity in development. For production, `httpOnly` cookies should be used to prevent XSS exposure.

---

## 🔒 Production Checklist

Before deploying to production, complete the following:

- [ ] Set `DEBUG=False` in `.env`
- [ ] Generate a strong, unique `SECRET_KEY`
- [ ] Set `ALLOWED_HOSTS` to your actual domain
- [ ] Set `CORS_ALLOWED_ORIGINS` to your frontend domain
- [ ] Run `.\venv\Scripts\python.exe manage.py collectstatic`
- [ ] Serve Django with **Gunicorn** behind **Nginx**
- [ ] Run `npm run build` and serve the `frontend/dist/` folder via Nginx
- [ ] Use environment secrets manager (AWS Secrets Manager, etc.) instead of `.env` file
- [ ] Switch JWT storage from `localStorage` to `httpOnly` cookies
- [ ] Enable MySQL SSL connection (`ssl_ca`, `ssl_cert`, `ssl_key` in DB OPTIONS)
- [ ] Set `REFRESH_TOKEN_LIFETIME` appropriately for your security requirements
