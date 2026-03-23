# Employee Directory & HR Portal

![Python](https://img.shields.io/badge/Python-3.11-blue) ![Django](https://img.shields.io/badge/Django-5.0-green) ![React](https://img.shields.io/badge/React-18-61DAFB) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)

HR management portal with role-based access for 200+ employees, department hierarchy, leave management, and onboarding workflow automation.

## Features
- Employee directory with grid/list view, search by skills
- Interactive org chart with expand/collapse
- Leave request submission, approval/rejection workflow
- Leave balance tracker (20 annual, 10 sick days)
- Company announcements with priority levels
- Onboarding task checklist with progress tracking
- CSV export of employee directory
- JWT auth with role-based UI

## Setup

### Backend
```bash
cd backend && pip install -r requirements.txt
cp .env.example .env && python manage.py migrate
python manage.py seed_data && python manage.py runserver
```

### Frontend
```bash
cd frontend && npm install && cp .env.example .env && npm run dev
```

Demo: admin / admin123
