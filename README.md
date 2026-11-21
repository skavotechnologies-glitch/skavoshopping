# AURELIUS SARTORIAL — Contemporary Menswear & Bespoke Tailoring Platform
> Timeless Elegance. Modern Mastery. Bespoke Craftsmanship.

A full-stack, enterprise-grade menswear e-commerce platform engineered across three integrated modules with JWT authentication, RBAC authorization, and cloud-ready deployment blueprints for Render (Backend) and Vercel (Storefront).

---

## 🏛 Platform Architecture

```
aurelius-sartorial/
├── frontend/       # MODULE 1: Luxury Customer Storefront (React 18, Vite, Tailwind CSS, Zustand)
├── admin/          # MODULE 2: Sartorial Management Console & Admin Portal (React 18, Vite, Recharts)
└── backend/        # MODULE 3: Spring Boot 3 REST API & Database (Java 21+, PostgreSQL/H2, JWT, Flyway)
```

| Module | Purpose | Tech Stack | Default Port | Documentation |
| :--- | :--- | :--- | :--- | :--- |
| **Module 1: Storefront** | Customer portal with editorial design, menswear filtering, sizing, bag, checkout & orders | React 18, Vite, Tailwind CSS, Zustand, Lucide Icons | `http://localhost:3000` | [`frontend/README.md`](./frontend/README.md) |
| **Module 2: Admin** | Atelier operations, inventory sizing tracking, order status, catalog CRUD & metrics | React 18, Vite, Tailwind CSS, Recharts, Lucide Icons | `http://localhost:3001` | [`admin/README.md`](./admin/README.md) |
| **Module 3: Backend** | REST API, Spring Security, HMAC-SHA512 JWT Auth, Flyway, PostgreSQL / H2 | Spring Boot 3.3.5, Java 21+, Hibernate, Docker | `http://localhost:8080` | [`backend/README.md`](./backend/README.md) |

---

## 🚀 Quick Start Guide

### 1. Boot Backend (Module 3)
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```
- API Base URL: `http://localhost:8080`
- Swagger UI Documentation: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/actuator/health`

### 2. Boot Customer Website (Module 1)
```powershell
cd frontend
npm run dev
```
- Available at: `http://localhost:3000`

### 3. Boot Admin Dashboard (Module 2)
```powershell
cd admin
npm run dev
```
- Available at: `http://localhost:3001`

---

## 🔐 Credentials & Authentication (JWT Secured)

Authentication is secured using HMAC-SHA512 signed JWT access tokens with BCrypt password hashing and Role-Based Access Control (RBAC).

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Atelier Director (Admin)** | `admin@technova.com` | `Admin@2026!` | Admin Management Console (`http://localhost:3001`) |
| **Client / Gentleman** | `customer@technova.com` | `password123` | Storefront (`http://localhost:3000`) |

---

## ☁️ Cloud Deployment Blueprints

- **Backend (Render.com)**:
  - Multi-stage Docker container (`backend/Dockerfile`) with dynamic `${PORT:8080}` binding and PostgreSQL integration.
  - Blueprint: `backend/render.yaml`
- **Frontend (Vercel)**:
  - Vite SPA configuration with routing rewrites in `frontend/vercel.json`.
  - Continuous deployment configured for git pushes to `main`.
- Complete step-by-step instructions available in `DEPLOYMENT_GUIDE_RENDER_VERCEL.md`.
