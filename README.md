# Beauty Salon Inventory Management System

A full-stack web application designed to simplify beauty salon operations through centralized inventory management, work-entry tracking, expense monitoring, and business reporting.

## Live Demo

- **Frontend:** https://beauty-salon-inventory-rho.vercel.app
- **Backend:** https://beauty-salon-inventory-sys.onrender.com
- **GitHub:** https://github.com/Rohit-air320/Beauty_Salon_Inventory-Sys

## Features

- **Authentication:** Secure admin login using JWT-based authentication and BCrypt password hashing.
- **Dashboard:** Overview of salon operations and business statistics.
- **Inventory Management:** Manage salon inventory and stock information.
- **Work Entries:** Record and manage salon work entries.
- **Reports:** View business reports and performance information.
- **Expense Management:** Track salon expenses.
- **Profile Management:** Update user profile information.
- **Backup & Restore:** Backup and restore application data.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js |
| Backend | Java, Spring Boot |
| Database | MySQL |
| Authentication | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Deployment | Vercel, Render, Railway |
| Tools | Git, GitHub, VS Code, IntelliJ IDEA |

## System Architecture

- React.js provides the user interface.
- Spring Boot exposes REST APIs and handles business logic.
- Spring Security manages authentication and authorization.
- MySQL stores application data.
- The frontend and backend communicate through HTTP requests.
- The application is deployed using Vercel, Render, and Railway.

## Local Setup

### Prerequisites
- Node.js and npm
- Java 19
- Maven
- MySQL

### 1. Clone the repository

```bash
git clone https://github.com/Rohit-air320/Beauty_Salon_Inventory-Sys.git
cd Beauty_Salon_Inventory-Sys
```

### 2. Start the backend

Navigate to the backend directory:

```bash
cd backend
```

Configure your database connection and required environment variables.

Run:

```bash
mvn spring-boot:run
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Configure the backend URL in your frontend environment:

```env
REACT_APP_BACKEND_URL=http://localhost:8080
```

Start the React application:

```bash
npm start
```

The frontend will run at `http://localhost:3000`.

## Deployment

| Component | Hosting |
|---|---|
| React Frontend | Vercel |
| Spring Boot Backend | Render |
| MySQL Database | Railway |

Production credentials and secrets are managed through environment variables and are not stored in the source code.

## Developer

Developed as a full-stack software engineering project to demonstrate practical experience in Java, Spring Boot, React.js, REST APIs, database integration, authentication, and cloud deployment.
