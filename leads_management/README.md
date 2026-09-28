# Lead Management System API

Django REST Framework backend for a dynamic Lead Management System.

## Included features

1. Duplicate lead detection
   - Duplicate email detection (case-insensitive)
   - Duplicate phone detection (normalized)
   - Duplicate create/update returns HTTP 409
   - Duplicate report endpoint

2. Lead source tracking
   - Website
   - Referral
   - Social Media
   - Cold Call
   - Email
   - Advertisement
   - Other

3. Employee performance
   - Assigned leads
   - Status-wise counts
   - Converted/lost leads
   - Conversion rate
   - Completed follow-ups
   - Employees see their own performance; manager/admin see all employees

4. Role-based access
   - Admin = Django superuser
   - Manager = assigned through Django Admin -> User -> User Profile -> Role
   - Employee = default role for normal registration
   - Only managers can assign or bulk-distribute leads
   - Employees can create, view, edit, and cannot delete leads
   - Manager/admin can delete leads
   - Lead assignment is not writable through normal Lead create/update; use assignment endpoints

5. Bulk lead distribution
   - Manager can see all unassigned leads
   - Manager can distribute unassigned leads in sequential batches
   - Existing assignments are never changed
   - Example: batch_size=8 with 3 employees assigns first 8 to employee 1, next 8 to employee 2, next 8 to employee 3, etc.

6. Existing dynamic features
   - Lead assignment
   - Status update
   - Follow-ups
   - Activity/history
   - Dashboard
   - Search/filtering/pagination

## Demo credentials

Admin:
- Username: admin
- Email: admin@example.com
- Password: Admin@123

Manager:
- Username: manager1
- Email: manager@example.com
- Password: Manager@123

Employees:
- employee1 / employee1@example.com / Employee@123
- employee2 / employee2@example.com / Employee@123
- employee3 / employee3@example.com / Employee@123

The included `db.sqlite3` is reset and contains 25 fresh demo leads.

Demo assignment:
- Lead IDs 1-8 -> employee1
- Lead IDs 9-15 -> employee2
- Lead IDs 16-25 -> unassigned

This makes it easy to test both existing assignments and bulk distribution.

## Setup

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The included database already contains demo data. If you replace/delete the database, run migrations first and create your own users/demo records.

## Authentication

Login:
- POST `/api/account/login/`

Use the returned token:

`Authorization: Token <token>`

Registration:
- POST `/api/account/register/`

Normal registration creates an Employee account. Only an administrator should promote a user to Manager through Django Admin.

## Main API list

### Leads
- POST `/api/leads/`
- GET `/api/leads/`
- GET `/api/leads/<id>/`
- PUT `/api/leads/<id>/`
- PATCH `/api/leads/<id>/`
- DELETE `/api/leads/<id>/`

### Duplicate detection
- GET `/api/leads/duplicates/`

Creating/updating a lead with an existing email or phone returns `409 Conflict`.

### Lead source
Use the `source` field while creating/updating a lead.

Example:
```json
{
  "name": "New Client",
  "email": "client@example.com",
  "service_required": "Django Development",
  "source": "Referral"
}
```

### Assignment
Only a Manager can use:
- PATCH `/api/leads/<id>/assign/`

Body:
```json
{
  "assigned_to_id": 3
}
```

### Unassigned leads
Only a Manager can use:
- GET `/api/leads/unassigned/`

### Bulk distribution
Only a Manager can use:
- POST `/api/leads/auto-assign/`

Example:
```json
{
  "employee_ids": [3, 4, 5],
  "batch_size": 8
}
```

The endpoint processes only unassigned leads and never overwrites an existing assignment.

### Employee performance
- GET `/api/performance/`

Employee gets own performance. Manager/Admin gets all employees' performance.

### Status
- PATCH `/api/leads/<id>/status/`

### Follow-ups
- GET `/api/leads/<id>/followups/`
- POST `/api/leads/<id>/followups/`
- PATCH `/api/leads/<id>/followups/<followup_id>/`
- DELETE `/api/leads/<id>/followups/<followup_id>/`

### Activity history
- GET `/api/leads/<id>/activities/`

### Dashboard
- GET `/api/dashboard/`

## Search and filters

- `/api/leads/?search=Rahul`
- `/api/leads/?status=Qualified`
- `/api/leads/?country=India`
- `/api/leads/?service=Web`
- `/api/leads/?source=Referral`
- `/api/leads/?assigned_to=employee1`
- `/api/leads/?budget_min=50000&budget_max=200000`
- `/api/leads/?page=1`

## Role workflow

1. Admin logs into `/admin/`.
2. Open Users.
3. Open a normal user.
4. In User Profile, set Role = Manager.
5. Save.
6. That user logs in normally through `/api/account/login/`.
7. The login response contains `role: "manager"`.
8. Manager can open `/api/leads/unassigned/`.
9. Manager can bulk distribute those leads using `/api/leads/auto-assign/`.
10. Employees can create/view/edit leads but receive `403 Forbidden` when trying to delete or assign.

## Tests

```bash
python manage.py test leadsapp
```


```terminal start command
Python manage.py runserver
``` 