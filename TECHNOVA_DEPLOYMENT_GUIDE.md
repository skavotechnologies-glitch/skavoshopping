# TECHNOVA — Setup & Production Deployment Guide
**Project Name**: TECHNOVA  
**Tagline**: *Discover Technology. Experience Innovation.*  
**Version**: 1.0.0 Production Release  

---

## 1. System Requirements

| Component | Minimum Version | Recommended Version |
| :--- | :--- | :--- |
| **Java Development Kit (JDK)** | Java 21 LTS | Java 21 or Java 23 |
| **Node.js** | Node.js 18 LTS | Node.js 20 or 22 LTS |
| **npm** | npm 9.0+ | npm 10+ |
| **Build Tool (Backend)** | Apache Maven 3.8+ | Apache Maven 3.9.9 (or bundled `mvnw.cmd`) |
| **Relational Database** | MySQL 8.0+ | MySQL 8.0 / 8.4 LTS (or in-memory H2 for dev) |
| **Reverse Proxy** | Nginx 1.22+ | Nginx 1.26+ with TLS 1.3 |

---

## 2. Local Development Setup

The platform supports both zero-configuration in-memory H2 development mode and full MySQL mode.

### Step 1: Start Backend (Port 8080)
```powershell
cd backend
# Starts in dev profile with auto-seeded H2 database:
.\mvnw.cmd spring-boot:run
```
- **API Base URL**: `http://localhost:8080`
- **Swagger Documentation**: `http://localhost:8080/swagger-ui/index.html`
- **H2 Console**: `http://localhost:8080/h2-console`
  - *JDBC URL*: `jdbc:h2:mem:technovadb`
  - *User*: `sa`
  - *Password*: *(leave empty)*

### Step 2: Start Customer Storefront (Port 3000)
```powershell
cd frontend
npm install
npm run dev -- --port 3000
```
- Available at: `http://localhost:3000`

### Step 3: Start Admin Console (Port 3001)
```powershell
cd admin
npm install
npm run dev -- --port 3001
```
- Available at: `http://localhost:3001`

---

## 3. Environment Variables Reference

### Backend (`application.yml` / `application-prod.yml`)

| Variable | Description | Default (Dev) | Production Example |
| :--- | :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Active Spring profile | `dev` | `prod` |
| `DB_HOST` | MySQL hostname | `localhost` | `db.production.internal` |
| `DB_PORT` | MySQL port | `3306` | `3306` |
| `DB_NAME` | Database schema name | `technova_db` | `technova_prod` |
| `DB_USERNAME` | Database username | `root` | `technova_app` |
| `DB_PASSWORD` | Database password | *(empty)* | `StrongRandomPass#2026` |
| `JWT_SECRET` | HMAC-SHA512 signing key (min 64 chars hex) | Dev default | `StrongHexEncodedKey...` |
| `CORS_ALLOWED_ORIGINS` | Permitted origins (comma separated) | `http://localhost:3000,http://localhost:3001` | `https://technova.com,https://admin.technova.com` |
| `RAZORPAY_KEY_ID` | Razorpay Merchant Key ID | `rzp_test_technova12345` | `rzp_live_abc123456789` |
| `RAZORPAY_KEY_SECRET` | Razorpay Secret Key | `test_secret_technova_67890` | `LiveSecretKeyFromDashboard` |
| `RAZORPAY_WEBHOOK_SECRET`| Razorpay Webhook Signature Secret | `whsec_technova_test_secret`| `LiveWebhookSecretKey` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Cloud Identifier | `technova-media` | `my-prod-cloud` |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | `123456789012345` | `ProdApiKey` |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | `abcdefghijklmnopqrstuvwxyz0` | `ProdApiSecret` |

### Frontend & Admin (`.env`)

| Variable | Target | Description | Example |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Frontend & Admin | Spring Boot REST endpoint | `https://api.technova.com/api/v1` |
| `VITE_RAZORPAY_KEY_ID` | Frontend | Public Razorpay key for client modal | `rzp_live_abc123456789` |

---

## 4. Production Docker Architecture

### `docker-compose.yml`
```yaml
version: '3.8'

services:
  mysqldb:
    image: mysql:8.0
    container_name: technova-mysql
    restart: always
    environment:
      MYSQL_DATABASE: technova_prod
      MYSQL_ROOT_PASSWORD: RootSecurePassword#2026
      MYSQL_USER: technova_app
      MYSQL_PASSWORD: AppSecurePassword#2026
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      timeout: 5s
      retries: 10

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: technova-backend
    restart: always
    depends_on:
      mysqldb:
        condition: service_healthy
    environment:
      SPRING_PROFILES_ACTIVE: prod
      DB_HOST: mysqldb
      DB_PORT: 3306
      DB_NAME: technova_prod
      DB_USERNAME: technova_app
      DB_PASSWORD: AppSecurePassword#2026
      JWT_SECRET: ${JWT_SECRET}
      CORS_ALLOWED_ORIGINS: "https://technova.com,https://admin.technova.com"
      RAZORPAY_KEY_ID: ${RAZORPAY_KEY_ID}
      RAZORPAY_KEY_SECRET: ${RAZORPAY_KEY_SECRET}
      CLOUDINARY_CLOUD_NAME: ${CLOUDINARY_CLOUD_NAME}
      CLOUDINARY_API_KEY: ${CLOUDINARY_API_KEY}
      CLOUDINARY_API_SECRET: ${CLOUDINARY_API_SECRET}
    ports:
      - "8080:8080"

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: technova-storefront
    restart: always
    ports:
      - "3000:80"

  admin:
    build:
      context: ./admin
      dockerfile: Dockerfile
    container_name: technova-admin
    restart: always
    ports:
      - "3001:80"

volumes:
  mysql_data:
```

### Backend Dockerfile (`backend/Dockerfile`)
```dockerfile
# Multi-stage build
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/technova-backend-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
```

### Frontend & Admin Dockerfile (`frontend/Dockerfile` & `admin/Dockerfile`)
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.26-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Single-Page App Nginx Routing (`nginx.conf`)
```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
}
```

---

## 5. Nginx Reverse Proxy with SSL

```nginx
# Customer Storefront
server {
    listen 443 ssl http2;
    server_name technova.com www.technova.com;

    ssl_certificate /etc/letsencrypt/live/technova.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/technova.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }

    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}

# Admin Management Portal
server {
    listen 443 ssl http2;
    server_name admin.technova.com;

    ssl_certificate /etc/letsencrypt/live/admin.technova.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.technova.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }

    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }
}
```

---

## 6. Verification & Health Monitoring

- **Spring Boot Actuator Health**:
  ```bash
  curl -s http://localhost:8080/actuator/health
  # Expected Response: {"status":"UP"}
  ```
- **Public Product Catalog**:
  ```bash
  curl -s http://localhost:8080/api/v1/products
  ```
- **Admin KPI Overview**:
  ```bash
  curl -s -H "Authorization: Bearer <ADMIN_JWT>" http://localhost:8080/api/v1/admin/dashboard
  ```
