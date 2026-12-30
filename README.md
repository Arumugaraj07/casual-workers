# Casual Workers — AI-Powered Job Discovery Platform

Casual Workers connects daily-wage workers and temporary job seekers with local employers using React, Tailwind CSS, Django REST Framework, PostgreSQL, and a 5-agent AI architecture.

## Project Structure

```text
Casual workers/
├── frontend/          # React + Vite + Tailwind CSS UI
│   ├── src/
│   │   ├── components/    # Navbar, JobCard, Footer, AuthModal
│   │   ├── data/          # Clearly labelled sampleData.js
│   │   ├── pages/         # HomePage, WorkerDashboard, EmployerDashboard, AIAssistantPage
│   │   └── services/      # API client with offline sample fallback
│   └── .env.example
├── backend/           # Django + DRF + PostgreSQL API
│   ├── casual_workers_backend/
│   ├── jobs/              # Models, serializers, views, seed_sample_data command
│   ├── requirements.txt
│   └── .env.example
└── ai_agents/         # Multi-Agent AI Architecture
    ├── config.py          # Env-based LLM configuration (no hardcoded keys)
    ├── agents.py          # Request Understanding, Job Search, Matching, Verification, Notification
    ├── orchestrator.py    # CasualWorkersOrchestrator
    └── test_agents.py     # Unit tests
```

## How to Run

### 1. Frontend (React + Tailwind CSS)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. The frontend includes clearly labelled sample data so all pages work immediately even before starting the backend.

### 2. Backend (Django REST Framework + PostgreSQL)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Update .env with your PostgreSQL credentials (or set DB_ENGINE=sqlite for quick local testing)
python manage.py makemigrations
python manage.py migrate
python manage.py seed_sample_data
python manage.py runserver
```
The API will be available at `http://localhost:8000/api/`.

### 3. Run AI Multi-Agent Tests
```bash
python -m unittest ai_agents/test_agents.py -v
```
