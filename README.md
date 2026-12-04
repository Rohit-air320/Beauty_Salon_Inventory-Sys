# Beauty Salon Inventory & Service Management System

A full stack application to manage salon services, inventory (with low-stock
alerts), daily work entries, revenue reports, and data backup/restore.

**Stack**
- Backend: Spring Boot 3, Spring Data JPA (Hibernate), Spring Security + JWT, MySQL
- Frontend: React 18, React Router, Tailwind CSS, Recharts

**Default login:** username `admin`, password `password123` (auto-created on
first run of the backend).

---

## Prerequisites

- Java 17+ (`java -version`)
- Maven 3.8+ (`mvn -version`)
- Node.js 18+ and npm (`node -version`)
- MySQL Server running locally (or a remote MySQL instance)

---

## 1. Set up the database

Just make sure MySQL is running. You don't need to manually create the
database — `createDatabaseIfNotExist=true` in the connection string handles
that. If your MySQL root password isn't `root`, update it in
`backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=root
```

## 2. Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API will start on **http://localhost:8080**. On first run it creates the
tables (via Hibernate `ddl-auto=update`) and seeds the default admin user.

## 3. Run the frontend

In a separate terminal:

```bash
cd frontend
npm install
npm start
```

The app opens on **http://localhost:3000** and talks to the backend at the
URL configured in `frontend/.env` (`REACT_APP_BACKEND_URL=http://localhost:8080`).

## 4. Log in

Go to http://localhost:3000, log in with `admin` / `password123`, and you're in.

---

## Project structure

```
backend/
  src/main/java/com/beautysalon/inventory/
    entity/         User, ServiceItem, InventoryItem, WorkEntry, WorkEntryLineItem
    repository/      Spring Data JPA repositories
    security/        JWT util, filter, UserDetailsService
    config/          SecurityConfig, DataSeeder (creates default admin)
    dto/             Request/response payloads
    service/         Business logic
    controller/      REST endpoints
    exception/       Global error handling
  src/main/resources/application.properties

frontend/
  src/
    api/             Axios client + one module per resource
    context/         AuthContext (JWT stored in localStorage)
    components/      Shared UI: Button, Input, Card, Modal, Navbar, Layout
    pages/           Login, Dashboard, Services, Inventory, WorkEntries, Reports, Settings
    routes/          PrivateRoute guard
```

## API overview

| Method | Endpoint                        | Description                          |
|--------|----------------------------------|---------------------------------------|
| POST   | /api/auth/login                  | Login, returns JWT                    |
| GET/POST/PUT/DELETE | /api/services              | Manage services                       |
| GET/POST/PUT/DELETE | /api/inventory              | Manage inventory items                |
| GET    | /api/inventory/low-stock         | Items at or below their threshold     |
| GET/POST/PUT/DELETE | /api/work-entries           | Manage daily work entries             |
| GET    | /api/reports/summary?start=&end= | Revenue summary, top services         |
| GET    | /api/export                      | Download full data as JSON            |
| POST   | /api/restore                     | Restore data from an exported JSON    |

All endpoints except `/api/auth/login` require an `Authorization: Bearer <token>`
header — the frontend handles this automatically once you're logged in.

## Talking about this project in interviews

A few things worth highlighting:
- **JWT stateless auth** with Spring Security (`SessionCreationPolicy.STATELESS`), a custom `OncePerRequestFilter`, and BCrypt password hashing.
- **Proper relational modeling**: work entries have a one-to-many relationship to line items (`WorkEntryLineItem`) instead of a flattened JSON blob — a normalized design.
- **Layered architecture**: Controller → Service → Repository, with DTOs separating API contracts from entities, and a `@RestControllerAdvice` for centralized error handling.
- **Derived reporting**: revenue-by-service and revenue-by-date aggregation computed in `ReportService` from raw work entries, no denormalized report tables.
