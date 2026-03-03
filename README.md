# 🎓 EduBridge — AI-Powered Learning Management System

A full-stack LMS with AI-powered course recommendations, interactive quizzes, certificate generation, discussion forums, and comprehensive admin controls.

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16, React 19, Tailwind CSS |
| **Backend** | Django 5.1, Django REST Framework |
| **Database** | MySQL 8.0 |
| **ML/AI** | TensorFlow 2.20, scikit-learn |
| **PDF** | ReportLab |
| **Auth** | JWT (SimpleJWT) |
| **DevOps** | Docker, Docker Compose, Jenkins |

## 📦 Features

### ✅ Implemented Modules

| Module | Backend | Frontend |
|--------|---------|----------|
| **User Authentication** | JWT auth, role-based (student/faculty/admin) | Login, Register, Protected routes |
| **Course Management** | CRUD, categories, enrollment, progress tracking | Course listing, detail, instructor dashboard |
| **Quiz Engine** | MCQ with auto-evaluation, attempt tracking | Per-question 1-min timer, A/B/C/D choices |
| **Certificate Generation** | Eligibility logic, ReportLab PDF, UUID verification | Generate, download, public verify page |
| **Discussion Forum** | Threads, nested replies, likes, moderation | Forum listing, replies, inline interactions |
| **AI Recommendations** | TensorFlow NCF + content-based + popularity | Recommended courses section on homepage |
| **Admin Dashboard** | Platform analytics, user/course management, audit logs | 4-tab dashboard with charts and tables |

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL 8.0+

### Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Linux/Mac
pip install -r requirements.txt
```

Create `backend/.env`:
```env
DB_NAME=edubridge
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
SECRET_KEY=your-secret-key-here
DEBUG=True
```

Run migrations and seed data:
```bash
python manage.py migrate
python manage.py seed_courses
python manage.py seed_quizzes
python manage.py runserver 8000
```

### Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

```bash
npm run dev
```

### Docker (Full Stack)
```bash
docker-compose up --build
```

## 👤 Default Users

| Username | Password | Role |
|----------|----------|------|
| `admin1` | `Admin123!` | Admin |
| `professor` | `Faculty123!` | Faculty |

## 📡 API Endpoints

### Authentication (`/api/auth/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register/` | Register new user |
| POST | `/login/` | Get JWT tokens |
| GET | `/profile/` | Get user profile |

### Courses (`/api/courses/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | List all courses |
| GET | `/<slug>/` | Course detail |
| POST | `/<slug>/enroll/` | Enroll in course |
| POST | `/<slug>/progress/` | Update progress |

### Quizzes (`/api/quizzes/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/course/<slug>/` | List quizzes |
| POST | `/<id>/start/` | Start attempt |
| POST | `/<id>/submit/` | Submit answers |

### Certificates (`/api/certificates/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/check/<slug>/` | Check eligibility |
| POST | `/generate/<slug>/` | Generate certificate |
| GET | `/verify/<uuid>/` | Public verification |

### Discussions (`/api/discussions/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/course/<slug>/` | List/create threads |
| POST | `/course/<slug>/<id>/posts/` | Create reply |
| POST | `/course/<slug>/like/` | Toggle like |

### Recommendations (`/api/recommendations/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/recommended/` | Get recommendations |
| GET | `/trending/` | Trending courses |
| POST | `/rate/<slug>/` | Rate a course |

### Admin (`/api/admin-dashboard/`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/overview/` | Platform analytics |
| GET | `/users/` | List users |
| POST | `/courses/<id>/` | Manage course |
| GET | `/logs/` | System logs |

## 📁 Project Structure

```
EduBridge/
├── backend/
│   ├── config/              # Django settings, URLs
│   ├── apps/
│   │   ├── accounts/        # User model, auth views
│   │   ├── courses/         # Course, Lesson, Enrollment
│   │   ├── quizzes/         # Quiz, Question, Attempt
│   │   ├── certificates/    # Certificate, PDF generation
│   │   ├── discussions/     # Thread, Post, Like
│   │   ├── recommendations/ # AI engine, UserInteraction
│   │   └── administration/  # Admin APIs, SystemLog
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # Auth context
│   │   └── lib/             # API client
│   └── Dockerfile
├── docker-compose.yml
├── Jenkinsfile
└── README.md
```

## 🤖 AI Recommendation Engine

The recommendation system uses a 3-tier hybrid approach:

1. **TensorFlow NCF** — Neural Collaborative Filtering with user/course embeddings
2. **Content-Based** — Category preferences from enrolled courses
3. **Popularity** — Enrollment-count fallback for cold-start users

Train the model:
```bash
python manage.py train_model
```

## 📄 License

This project is developed for educational purposes.
