# 🔗 LinkForge – URL Shortener

**LinkForge** is a full-stack URL Shortener application that allows authenticated users to convert long URLs into short, shareable links. It also provides URL management, public and private link visibility, click tracking, analytics, and role-based dashboards.

The project is built using **FastAPI, PostgreSQL, Neon Auth, JavaScript, HTML, CSS, and Vite**.

> **Project Status:** Under Development 🚧

---

## 📌 Table of Contents

1. [Overview](#-overview)
2. [Features](#-features)
3. [Technology Stack](#-technology-stack)
4. [Project Architecture](#-project-architecture)
5. [Project Structure](#-project-structure)
6. [Database Design](#-database-design)
7. [Authentication and Authorization](#-authentication-and-authorization)
8. [How LinkForge Works](#-how-linkforge-works)
9. [API Endpoints](#-api-endpoints)
10. [Installation and Setup](#-installation-and-setup)
11. [Environment Variables](#-environment-variables)
12. [Running the Application](#-running-the-application)
13. [Application Pages](#-application-pages)
14. [Security Considerations](#-security-considerations)
15. [Future Improvements](#-future-improvements)
16. [Author](#-author)

---

## 📖 Overview

LinkForge is designed to make long URLs easier to share and manage.

Users can create short links after signing in, manage their created URLs through a personal dashboard, and track link performance through click analytics.

The application also supports public and private URL visibility. Public URLs can appear in the public URLs section, while private URLs remain hidden from that listing.

LinkForge includes role-based access for regular users and administrators, providing separate dashboards and management capabilities.

---

## ✨ Features

### 🔗 URL Management
- Convert long URLs into short, unique links.
- Automatically generate an 8-character alphanumeric short code.
- Copy shortened URLs easily.
- Preview destination URLs before visiting them.
- Delete URLs from the user's dashboard.
- Short links have a fixed validity period of 7 days.

### 🔐 Authentication
- User registration and login using Neon Auth.
- Email verification through the authentication provider.
- Authentication required before creating short URLs.
- Protected backend API endpoints.
- JWT-based token verification.

### 🌐 Public and Private URLs
- Choose between public and private visibility when creating a URL.
- Public URLs are displayed in the public URLs section.
- Private URLs are excluded from the public listing.
- Users can manage their own URLs through their dashboard.

**Note:** Private visibility controls listing and discovery. It does not prevent someone with the direct short link from opening it.

### 📊 User Dashboard
- View personal URL statistics.
- Monitor total URLs created.
- Track total clicks.
- View active and expired URLs.
- Manage previously created links.

### 👨‍💻 Admin Dashboard
- Separate dashboard for administrators.
- View platform-level information.
- Access URL and user management features.
- Role-based access restrictions for administrative APIs.

### 📈 Platform Statistics
- Display aggregate platform statistics.
- Show total registered users.
- Show total URLs created.
- Show total clicks across the platform.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend page structure |
| CSS3 | Styling and responsive layouts |
| JavaScript | Frontend functionality |
| Vite | Frontend development server and build tool |
| FastAPI | Backend REST API |
| Python | Backend programming language |
| PostgreSQL | Relational database |
| Neon | Hosted PostgreSQL database |
| Neon Auth | User authentication |
| SQLAlchemy | Database ORM |
| PyJWT | JWT verification |
| Uvicorn | ASGI server |

---

## 🏗️ Project Architecture

LinkForge follows a frontend-backend architecture.

```text
             USER
               |
               v
       FRONTEND (Vite)
       HTML / CSS / JS
               |
               v
        FASTAPI BACKEND
               |
       -------------------
       |        |        |
       v        v        v
   Neon Auth  JWT     SQLAlchemy
                        |
                        v
                  PostgreSQL
```

**Frontend:** Handles user interaction, authentication screens, dashboards, URL creation, and URL management.

**Backend:** Handles URL generation, redirects, database operations, analytics, and access control.

**Database:** Stores user URLs, click records, and application roles.

**Authentication:** Neon Auth handles user authentication, while the backend verifies access tokens before allowing protected operations.

---

## 📁 Project Structure

```text
LinkForge/
│
├── frontend/
│   ├── index.html
│   ├── auth.html
│   ├── shortener.html
│   ├── dashboard.html
│   ├── admin-dashboard.html
│   ├── public-urls.html
│   ├── public-preview.html
│   │
│   ├── auth.js
│   ├── auth-page.js
│   ├── script.js
│   ├── dashboard.js
│   ├── admin-dashboard.js
│   ├── welcome.js
│   ├── public-urls.js
│   ├── public-preview.js
│   │
│   └── style.css
│
├── backend/
│   ├── main.py
│   ├── auth.py
│   ├── database.py
│   └── models.py
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

*The structure above represents the main application files. Additional files may be added as development continues.*

---

## 🗄️ Database Design

LinkForge uses PostgreSQL to store application data.

The main application models are:

### 1. URL

Stores information about shortened URLs.

| Field | Description |
|---|---|
| id | Unique URL record ID |
| original_url | Original destination URL |
| short_code | Unique 8-character short code |
| user_id | ID of the URL owner |
| is_public | Indicates public or private visibility |
| created_at | URL creation timestamp |
| expires_at | URL expiration timestamp |

### 2. Click

Stores click activity for shortened URLs.

| Field | Description |
|---|---|
| id | Unique click record ID |
| url_id | Associated URL record |
| clicked_at | Timestamp of the click |

### 3. UserRole

Stores application-level user roles.

| Field | Description |
|---|---|
| id | Unique role record ID |
| user_id | Associated user ID |
| role | Application role, such as user or admin |

Neon Auth also maintains its own authentication-related records.

---

## 🔐 Authentication and Authorization

LinkForge uses Neon Auth for authentication and JWT verification for protecting backend resources.

The authentication flow works as follows:

1. A user registers or logs in through Neon Auth.
2. Neon Auth provides an authentication session and token.
3. The frontend sends the token with requests to protected backend endpoints.
4. FastAPI verifies the JWT using the configured JWKS endpoint.
5. The backend identifies the authenticated user.
6. Role-based checks restrict administrator-only operations.

Regular users and administrators are redirected to their respective dashboards after login.

---

## ⚙️ How LinkForge Works

### Step 1: User Authentication
The user registers or logs in before accessing URL creation functionality.

### Step 2: URL Submission
The authenticated user enters a long URL and selects its visibility.

### Step 3: Short Code Generation
The backend generates a unique 8-character alphanumeric code and stores the URL in PostgreSQL.

### Step 4: Short URL Creation
The application returns a shortened link associated with the generated code.

### Step 5: Link Redirection
When someone opens the short link:
- The backend searches for the short code.
- It checks whether the URL is still valid.
- It records a click.
- It redirects the visitor to the original destination.

### Step 6: Analytics
Users can view their URL statistics through their dashboard, while platform-level statistics provide an overall view of application usage.

---

## 🔌 API Endpoints

The backend exposes REST API endpoints through FastAPI.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/shorten` | Create a shortened URL |
| GET | `/{short_code}` | Redirect to the original URL |
| GET | `/api/my-urls` | Get URLs belonging to the logged-in user |
| GET | `/api/public-urls` | Retrieve public URLs |
| GET | `/api/me/role` | Retrieve the current user's role |
| GET | `/api/analytics/daily` | Retrieve daily user analytics |
| GET | `/api/analytics` | Retrieve administrative analytics |
| GET | `/api/platform-stats` | Retrieve public platform statistics |

Some endpoints require authentication, and administrative endpoints require administrator authorization.

For the complete interactive API documentation, open:

`http://127.0.0.1:8000/docs`

---

## 🚀 Installation and Setup

Follow these steps to run LinkForge locally.

### Prerequisites

Make sure you have installed:

- Python 3.10 or later
- Node.js and npm
- A Neon PostgreSQL database
- A Neon Auth configuration

### 1. Clone the Repository

```bash
git clone https://github.com/varkush123/LinkForge.git
```

Move into the project directory:

```bash
cd LinkForge
```

### 2. Backend Setup

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the backend dependencies:

```bash
pip install fastapi uvicorn sqlalchemy psycopg2-binary python-dotenv "PyJWT[crypto]" "pydantic[email]"
```

*If a `requirements.txt` file is added to the project, you can install the dependencies using `pip install -r requirements.txt` instead.*

### 3. Frontend Setup

Install the frontend dependencies from the project root:

```bash
npm install
```

### 4. Configure Environment Variables

Create the environment files described in the next section.

---

## 🔑 Environment Variables

LinkForge uses environment variables to keep configuration values outside the source code.

### Backend Configuration

Create a `.env` file in the project root:

```env
DATABASE_URL=your_neon_postgresql_connection_string

NEON_AUTH_BASE_URL=your_neon_auth_base_url

NEON_AUTH_JWKS_URL=your_neon_auth_jwks_url
```

### Frontend Configuration

Create a `.env` file inside the `frontend/` directory:

```env
VITE_NEON_AUTH_URL=your_neon_auth_url
```

Replace the placeholder values with your own Neon project configuration.

**Important:** Never upload real database credentials, authentication secrets, or private environment variables to GitHub.

---

## ▶️ Running the Application

You need two terminals to run the frontend and backend.

### Terminal 1: Start the Backend

From the project root directory:

```bash
uvicorn backend.main:app --reload
```

Backend will run at:

`http://127.0.0.1:8000`

FastAPI documentation:

`http://127.0.0.1:8000/docs`

### Terminal 2: Start the Frontend

From the project root directory:

```bash
npm run dev
```

Frontend will run at:

`http://127.0.0.1:5500/`

Open the frontend URL in your browser to use LinkForge.

---

## 🖥️ Application Pages

| Page | Purpose |
|---|---|
| Welcome Page | Introduces LinkForge and displays platform statistics |
| Authentication Page | Handles registration and login |
| URL Shortener | Creates short URLs |
| User Dashboard | Manages personal URLs and analytics |
| Public URLs | Displays publicly listed URLs |
| Preview Page | Shows destination details before continuing |
| Admin Dashboard | Provides administrative management features |

---

## 🛡️ Security Considerations

LinkForge includes several security-related measures:

- Authentication before URL creation.
- JWT verification on protected backend endpoints.
- User-specific URL ownership.
- Role-based authorization for administrative operations.
- Environment variables for sensitive configuration.
- URL expiration checks before redirection.

The application is still under development. Additional production security hardening, including deployment-specific CORS configuration and production URL configuration, is planned.

---

## 🔮 Future Improvements

Planned improvements include:

- Production deployment.
- Custom short URL aliases.
- QR code generation.
- Advanced analytics and visual reports.
- More detailed click statistics.
- Rate limiting and abuse prevention.
- Improved responsive design.
- Automated testing.
- Production configuration and security hardening.

---

## 👩‍💻 Author

**Varsha Kushwaha**

- GitHub: [@varkush123](https://github.com/varkush123)
- Project Repository: [LinkForge](https://github.com/varkush123/LinkForge)

---

## 📄 License

A license has not yet been specified for this project.

---

⭐ If you find this project interesting, feel free to explore the repository and follow its development.

**Built with ❤️ as a learning and portfolio project.**
