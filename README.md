# AURELIUS SARTORIAL — Contemporary Menswear & Bespoke Tailoring Platform
> Timeless Elegance. Modern Mastery. Bespoke Craftsmanship.

A full-stack, enterprise-grade menswear e-commerce platform combining the **Customer Storefront** and **Admin Operations Console** in one unified `frontend/` application alongside the `backend/` Spring Boot REST API, with JWT authentication, RBAC authorization, Razorpay + Cash on Delivery payments, and cloud deployment support.

---

## 🏛 Platform Architecture

```
aurelius-sartorial/
├── package.json    # Root unified workspace scripts (dev, build, test:backend)
├── frontend/       # MODULE 1: Unified Storefront (/) + Admin Operations Console (/admin)
│   └── src/admin/  # Admin Console embedded seamlessly under /admin/*
└── backend/        # MODULE 2: Spring Boot 3 REST API & Database (Java 21+, PostgreSQL/H2, JWT, Flyway)
```

| Module | Purpose | Tech Stack | Default Port | Documentation |
| :--- | :--- | :--- | :--- | :--- |
| **Module 1: Unified Frontend** | Customer Storefront (`/`) & Admin Operations Console (`/admin`) | React 18, Vite, Tailwind CSS, Zustand, Recharts, Lucide Icons | `http://localhost:3000` | [`frontend/README.md`](./frontend/README.md) |
| **Module 2: Backend** | REST API, Spring Security, HMAC-SHA512 JWT Auth, Flyway, PostgreSQL / H2 | Spring Boot 3.3.5, Java 21+, Hibernate, Docker | `http://localhost:8080` | [`backend/README.md`](./backend/README.md) |

---

## 🚀 Quick Start Guide

### 1. Boot Backend (Module 2)
```powershell
npm run dev:backend
```
- API Base URL: `http://localhost:8080`
- Swagger UI Documentation: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/actuator/health`

### 2. Boot Unified Storefront & Admin Console (Module 1)
```powershell
npm run dev
```
- Storefront: `http://localhost:3000`
- Admin Operations Console: `http://localhost:3000/admin`

---

## 🔐 Credentials & Authentication (JWT Secured)

Authentication is secured using HMAC-SHA512 signed JWT access tokens with BCrypt password hashing and Role-Based Access Control (RBAC).

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Atelier Director (Admin)** | `admin@technova.com` | `Admin@2026!` | Admin Management Console (`http://localhost:3000/admin`) |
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
