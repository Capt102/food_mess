# Food Mess

Angular frontend and Django REST API for a shared food mess. PostgreSQL stores users, expenses, absences, and reviews. JWT authentication distinguishes admin accounts from member accounts.

## Frontend

From this directory:

```powershell
npm install
npm start
```

Angular runs at `http://localhost:4200` and calls the API at `http://localhost:8000/api`.

## Backend setup (Windows PowerShell)

Install Python 3.11 or newer and PostgreSQL. Create a PostgreSQL database and user matching the values in `backend/.env.example`, then from this directory run:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` with a private `DJANGO_SECRET_KEY` and your PostgreSQL credentials. PowerShell does not load `.env` automatically, so set the environment variables in the terminal before starting Django, or use your preferred dotenv loader. For a simple local session, set them directly:

```powershell
$env:DJANGO_SECRET_KEY = 'replace-with-a-long-random-secret'
$env:POSTGRES_DB = 'food_mess'
$env:POSTGRES_USER = 'food_mess'
$env:POSTGRES_PASSWORD = 'your-postgres-password'
$env:POSTGRES_HOST = '127.0.0.1'
$env:POSTGRES_PORT = '5432'
python manage.py makemigrations mess
python manage.py migrate
python manage.py createsuperuser
```

The initial superuser needs the `admin` mess role. Open `python manage.py shell` and run:

```python
from mess.models import User
u = User.objects.get(username="YOUR_SUPERUSER_USERNAME")
u.role = "admin"
u.save(update_fields=["role"])
```

Add member accounts in Django admin at `http://localhost:8000/admin/`, set each account's role to `member`, and create a username and password for each person. Start the API with:

```powershell
python manage.py runserver
```

Sign in to the Angular app with one of those accounts. The API endpoints are under `/api/`: `auth/token/`, `auth/token/refresh/`, `me/`, `members/`, `expenses/`, `absences/`, and `reviews/`.

## Roles

- Admins can add and delete expenses and view mess wide absences.
- Members can add or cancel their own future absences and post reviews.
- Authenticated users can view expenses and reviews.

Do not use the development defaults in production. Configure HTTPS, a secure secret key, `DEBUG=False`, production allowed hosts, and a production frontend origin before deployment.
