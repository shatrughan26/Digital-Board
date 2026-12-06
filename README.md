

\# Digital Board



A full-stack Digital Notice Board and Event Management System built using Next.js and Django.



\## Technology Stack



\### Frontend

\- Next.js

\- React.js

\- JavaScript

\- Tailwind CSS

\- Axios



\### Backend

\- Python

\- Django

\- Django REST Framework

\- JWT Authentication



\### Database

\- PostgreSQL



\## Project Structure



project/

├── frontend/

└── backend/



\## Installation



\### 1. Clone the repository



```bash

git clone YOUR\_REPOSITORY\_URL

cd project

```



\### 2. Frontend Setup



```bash

cd frontend

npm install

npm run dev

```



Frontend: http://localhost:3000



\### 3. Backend Setup



```bash

cd backend

python -m venv venv

```



Activate virtual environment on Windows:



```powershell

.\\venv\\Scripts\\Activate.ps1

```



Install dependencies:



```bash

pip install -r requirements.txt

```



Run migrations and start server:



```bash

python manage.py migrate

python manage.py runserver

```



Backend: http://127.0.0.1:8000

### 4. Frontend environment

Create `frontend/.env.local` from `frontend/.env.example`:

```text
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_MEDIA_BASE_URL=http://127.0.0.1:8000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

Restart the Next.js development server after changing environment variables.

The Digital Board routes are:

- `/board` - published notice board
- `/login` - Administrator and Faculty login
- `/dashboard` - role-aware notice management
- `/display` - full-screen digital display

Verify the frontend:

```powershell
cd frontend
npm run dev
npm run lint
npm run build
```

### Demo accounts

The local SQLite database can be seeded with:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Demo credentials:

- Super Admin: `superadmin` / `superadmin123`
- Administrator: `admin` / `admin123`
- Faculty: `faculty` / `faculty123`
- Student: `student` / `student123`

Change or remove demo credentials before deployment.



\## License



To be decided.



