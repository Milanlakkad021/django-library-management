# Library Management System

A web-based Library Management System developed using Python, Django, and Django REST Framework. The application manages books, library members, and borrowing records while providing a REST API for book management.

## Features

- Display available books and their details.
- Add and edit books through authenticated user accounts.
- Store book cover images.
- Manage library members and borrowing records.
- Sort borrowing records by member name or borrowing date.
- User registration, login, and logout.
- REST API for book CRUD operations.
- Token-based API authentication support.
- Unique ISBN constraint.
- Automated model and API testing.
- Optimized database queries using `select_related()`.

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Programming language |
| Django | Backend framework |
| Django REST Framework | REST API development |
| SQLite | Database |
| HTML and CSS | Frontend development |
| Bootstrap | User interface styling |
| Pillow | Image handling |
| python-dotenv | Environment configuration |
| Git and GitHub | Version control |

## Database Models

- **Book:** Stores title, author, publication date, ISBN, and cover image.
- **Member:** Stores member name, age, phone number, and email.
- **Borrowrecord:** Stores book and member relationships, borrowing date, and return date.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Milanlakkad021/django-library-management.git
cd django-library-management
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file using `.env.example` as a reference.

Generate a secret key:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Add the generated key to `.env`:

```dotenv
SECRET_KEY=your-generated-secret-key
DEBUG=True
```

### 5. Apply database migrations

```bash
python manage.py migrate
```

### 6. Create an admin user

```bash
python manage.py createsuperuser
```

### 7. Run the development server

```bash
python manage.py runserver
```

Open http://127.0.0.1:8000/ in your browser.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/books/` | Retrieve all books |
| POST | `/api/books/` | Create a book |
| GET | `/api/books/<id>/` | Retrieve book details |
| PUT | `/api/books/<id>/` | Update a book |
| PATCH | `/api/books/<id>/` | Partially update a book |
| DELETE | `/api/books/<id>/` | Delete a book |
| POST | `/api/token/` | Obtain authentication token |

## API Authentication

Obtain an authentication token by submitting a valid username and password to `/api/token/`.

Include the token in the request header:

```http
Authorization: Token YOUR_TOKEN
```

## Testing

Run automated tests using:

```bash
python manage.py test
```

## Security

- Environment variables for sensitive configuration.
- Login protection for book creation and editing pages.
- Authentication required for creating books through the list API.
- Sensitive files excluded using `.gitignore`.

## Future Improvements

- Book availability tracking.
- Advanced search and filtering.
- Role-based access control.
- Automated overdue notifications.
- Production deployment.

## Author

Milan Lakkad

MCA Student | Python and Django Developer