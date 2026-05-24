# User Management — Full-Stack Jr Technical Test

React 18 + .NET 8 + SQL Server  ·  JWT Auth  ·  Role-based CRUD

---

## Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, Vite, react-hook-form, Axios, Tailwind CSS |
| Backend  | .NET 8, ASP.NET Core Web API, EF Core 8 |
| Database | SQL Server (LocalDB for dev) |
| Auth     | JWT HS256, BCrypt (work factor 12) |

---

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)
- [Node.js 20+](https://nodejs.org/)
- [SQL Server LocalDB](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/sql-server-express-localdb)
  (bundled with Visual Studio or install separately via SQL Server Express)

---

## Quick Start

### 1 — Backend

```bash
cd backend

# Restore packages
dotnet restore

# Run (creates DB + seeds demo users automatically)
dotnet run --project src/UserManagement.Api
```

API runs at **http://localhost:5000**  
Swagger UI → **http://localhost:5000/swagger**

> **Connection string** is in `src/UserManagement.Api/appsettings.json`.  
> Default: `(localdb)\mssqllocaldb` — no password needed on Windows.

### 2 — Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy env file and edit if needed
cp .env.example .env

# Start dev server
npm run dev
```

App runs at **http://localhost:5173**

---

## Demo Credentials

| Role  | Email              | Password  |
|-------|--------------------|-----------|
| Admin | admin@demo.com     | Admin123! |
| User  | user@demo.com      | User123!  |

Passwords are hashed with BCrypt (work factor 12) on first startup.

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint           | Auth | Description       |
|--------|--------------------|------|-------------------|
| POST   | /api/auth/register | —    | Register new user |
| POST   | /api/auth/login    | —    | Login → JWT token |

### Users (`/api/users`)
| Method | Endpoint            | Auth        | Description                   |
|--------|---------------------|-------------|-------------------------------|
| GET    | /api/users          | Admin       | List users (search + paging)  |
| GET    | /api/users/{id}     | Admin / Own | Get user by ID                |
| POST   | /api/users          | Admin       | Create user                   |
| PUT    | /api/users/{id}     | Admin / Own | Update user                   |
| DELETE | /api/users/{id}     | Admin       | Delete user                   |

**Query params for GET /api/users:** `search`, `page`, `size`

### JWT Usage
All protected endpoints require:
```
Authorization: Bearer <access_token>
```

---

## Architecture

```
backend/
└── src/
    ├── UserManagement.Api          ← Controllers, Filters, Program.cs
    ├── UserManagement.Application  ← DTOs, Interfaces, Services (business logic)
    └── UserManagement.Infrastructure ← EF Core, Repositories, BCrypt, Seeder
```

- **Application** layer owns all interfaces — no dependency on Infrastructure.
- **Infrastructure** references Application (not vice versa).
- **API** references both.

### Key Decisions
- BCrypt work factor 12 for password hashing
- `EnsureCreatedAsync()` on startup — no EF migrations needed to run
- All emails normalised to lowercase
- Non-admin users cannot change `role` or `isActive` via PUT — stripped server-side
- `ClockSkew = TimeSpan.Zero` for strict JWT expiry

---

## Environment Variables

### Backend — `appsettings.json`
| Key | Default | Description |
|-----|---------|-------------|
| `ConnectionStrings:DefaultConnection` | LocalDB | SQL Server connection string |
| `Jwt:Key` | (change this!) | HS256 signing key (min 32 chars) |
| `Jwt:Issuer` | UserManagementApi | JWT issuer |
| `Jwt:Audience` | UserManagementClient | JWT audience |
| `Jwt:ExpirationMinutes` | 60 | Token lifetime |
| `Cors:AllowedOrigins` | http://localhost:5173 | Allowed frontend origins |

### Frontend — `.env`
| Key | Default | Description |
|-----|---------|-------------|
| `VITE_API_URL` | http://localhost:5000 | Backend base URL |

---

## Running in Production

1. Set a strong `Jwt:Key` (32+ random characters).
2. Update `Cors:AllowedOrigins` to your frontend domain.
3. Update the connection string for your production SQL Server.
4. Build frontend: `npm run build` → serve the `dist/` folder.

---

## Common Issues

**LocalDB not found**  
Install SQL Server Express or change the connection string to a full SQL Server instance.

**CORS error in browser**  
Check that `VITE_API_URL` in `.env` matches exactly the port the backend is running on.

**BCrypt takes a few seconds on first login**  
Normal — work factor 12 is intentionally slow for security.
