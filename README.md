 # Leads Management System

Leads management app — **React (Vite)** frontend + **Django REST Framework** backend.
Frontend developer ke perspective se pure frontend UI backend ke existing APIs par bana hai (koi backend change nahi).

## Project structure

```
leads_management_system/
├── leads_management/     # Django backend (port 8000)
│   ├── leadsapp/         # leads, follow-ups, performance, dashboard APIs
│   ├── account/          # login / register APIs
│   └── manage.py
└── lead frontend/
    └── lead/             # React + Vite frontend (dev port 5173)
        └── src/
            ├── api/      # API wrappers (auth, leads, manager, dashboard, client)
            ├── pages/    # Login, Register, Dashboard, Leads, LeadDetail, LeadNew, LeadEdit, Performance (Manager Center), NotFound
            ├── components/ (Layout, ProtectedRoute, RoleGuard, LeadForm, ConfirmDialog, FollowUpSection, ActivityTimeline, StatusBadge, StatCard)
            └── context/AuthContext.jsx
```

## Run project

### 1. Backend (Django)

```bash
cd leads_management
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

- Runs at `http://127.0.0.1:8000`
- Included `db.sqlite3` already has demo leads + users

### 2. Frontend (Vite)

```bash
cd "lead frontend\lead"
npm install
npm run dev
```

- Runs at `http://localhost:5173`
- `vite.config.js` proxy: `/api` -> `http://127.0.0.1:8000`

### 3. Open

Browser: `http://localhost:5173` → login page.

## Login credentials

| Role      | Username   | Password      |
|-----------|-----------|---------------|
| Admin     | `admin`   | `Admin@123`   |
| Manager   | `manager1`| `Manager@123` |
| Manager   | `manager2`| `Manager@123` |
| Employee  | `employee1`| `Employee@123`|
| Employee  | `employee2`| `Employee@123`|
| Employee  | `employee3`| `Employee@123`|

## Roles

- **Admin** (Django superuser): sab kuch — delete, assign, unassigned distribute, duplicates, Manager Center.
- **Manager**: create/view/edit/delete leads, assign leads, bulk auto-assign, unassigned + duplicates check.
- **Employee**: create/view/edit leads, follow-ups, apna dashboard. Delete/assign **nahi** kar sakta; "Manager Center" route par access denied.

`/performance` (Manager Center) sirf admin/manager ke liye (RoleGuard), employees ko 403/access denied.

## Registration flow

- `/register` se normal registration = **Employee** account (auto-login nahi hota; phir /login).
- **Manager** role register form se nahi banta (backend sirf authenticated admin ko manager banane deta hai). Manager banane ke liye: `http://127.0.0.1:8000/admin/` → Users → user → User Profile → Role = Manager.
- **Admin/superuser** sirf Django se create hota hai: `python manage.py createsuperuser`.

## Key pages

| Route          | Page                     | Access          |
|----------------|--------------------------|-----------------|
| `/login`       | Login                    | Public          |
| `/register`    | Register                 | Public          |
| `/`            | Dashboard                | Authenticated   |
| `/leads`       | Leads list + filters+pagination | Authenticated |
| `/leads/new`   | Create lead              | Authenticated   |
| `/leads/:id`   | Lead detail (status, follow-ups, activity, assign) | Authenticated |
| `/leads/:id/edit` | Edit lead            | Authenticated   |
| `/performance` | Manager Center (performance + unassigned + auto-assign + duplicates) | Admin/Manager |

## Build

```bash
cd "lead frontend\lead"
npm run build   # output in dist/
```

## Backend APIs used

- `POST /api/account/login/`, `POST /api/account/register/`
- `GET/POST /api/leads/`, `GET/PUT/PATCH/DELETE /api/leads/<id>/`
- `PATCH /api/leads/<id>/status/`, `PATCH /api/leads/<id>/assign/`
- `GET/POST .../followups/`, `PATCH/DELETE .../followups/<id>/`
- `GET .../activities/`
- `GET /api/leads/unassigned/`, `POST /api/leads/auto-assign/`, `GET /api/leads/duplicates/`
- `GET /api/dashboard/`, `GET /api/performance/`

Saare endpoints frontend me use hote hain — koi unused API nahi.