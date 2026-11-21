# AURELIUS SARTORIAL — Production Deployment Guide
## Deploying Backend to Render.com & Frontend to Vercel.com

This comprehensive guide details how to deploy the **AURELIUS SARTORIAL** luxury menswear e-commerce platform into production:
- **Backend (Spring Boot 3 + Java 21/23 + PostgreSQL)** on **[Render.com](https://render.com)**
- **Frontend (React 18 + Vite + Tailwind CSS)** on **[Vercel.com](https://vercel.com)**

---

## Architecture Overview

```mermaid
flowchart LR
    Client["Clients / Mobile / Web Browsers"] --> Vercel["Vercel Edge Network (Frontend SPA)\nhttps://aurelius-sartorial.vercel.app"]
    Vercel -- "REST API / HTTPS & JWT Bearer" --> Render["Render Web Service (Spring Boot 3)\nhttps://aurelius-backend.onrender.com"]
    Render --> DB[("Render Managed PostgreSQL\n(or MySQL / External DB)")]
```

---

## Part 1: Prerequisites & Repository Setup

1. **Initialize Git & Push to GitHub**
   Ensure your project is committed to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "feat: AURELIUS SARTORIAL menswear e-commerce release"
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPOSITORY_NAME>.git
   git push -u origin main
   ```

---

## Part 2: Deploying the Backend on Render.com

Render supports Spring Boot web services seamlessly using Docker or native environments. We have pre-configured a multi-stage `backend/Dockerfile` and `backend/render.yaml` for a zero-configuration deployment.

### Step 2.1: Create a PostgreSQL Database on Render (Recommended)
1. Log in to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** → **PostgreSQL**.
3. Configure the database:
   - **Name**: `aurelius-db`
   - **Database**: `aurelius_sartorial`
   - **User**: `aurelius_admin`
   - **Region**: Choose the region closest to your audience (e.g., *Oregon (US West)* or *Frankfurt (EU)* or *Singapore*).
   - **Plan**: Select **Free** (or Starter).
4. Click **Create Database**.
5. Once created, copy the **Internal Database URL** (for services inside Render) or **External Database URL**.

---

### Step 2.2: Create the Spring Boot Web Service
1. In the Render Dashboard, click **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Name**: `aurelius-backend`
   - **Region**: Same region as your database.
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Environment / Runtime**: Select **Docker** (recommended — uses the pre-configured [backend/Dockerfile](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/backend/Dockerfile)).
     *(Alternatively, if using native Java, set Build Command: `mvn clean package -DskipTests` and Start Command: `java -Dserver.port=$PORT -jar target/*.jar`)*
   - **Plan**: **Free** (or Starter).

---

### Step 2.3: Configure Backend Environment Variables on Render
Under the **Environment Variables** tab of your new Web Service, add:

| Key | Recommended Value | Notes |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | `prod` | Activates production database & Hibernate settings |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://<HOST>:<PORT>/aurelius_sartorial` | Paste from Render PostgreSQL details |
| `SPRING_DATASOURCE_USERNAME` | `<DB_USER>` | From your Render database |
| `SPRING_DATASOURCE_PASSWORD` | `<DB_PASSWORD>` | From your Render database |
| `SPRING_DATASOURCE_DRIVER_CLASS_NAME` | `org.postgresql.Driver` | Native PostgreSQL driver |
| `SPRING_JPA_DATABASE_PLATFORM` | `org.hibernate.dialect.PostgreSQLDialect` | PostgreSQL dialect |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | `update` | Automatically creates menswear tables & seed |
| `JWT_SECRET` | `404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970` | 256-bit secret key |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,https://*.vercel.app` | Allow your Vercel domains |

> [!TIP]
> If you prefer deploying with H2 in-memory storage for immediate free staging without creating a database, simply set `SPRING_PROFILES_ACTIVE=dev` and omit the datasource credentials.

4. Click **Deploy Web Service**.
5. Once deployment completes, copy your live backend URL (e.g., `https://aurelius-backend.onrender.com`).
6. Test it in your browser: `https://aurelius-backend.onrender.com/api/v1/categories` — it will return the 10 menswear categories in JSON!

---

## Part 3: Deploying the Frontend on Vercel.com

### Step 3.1: Import Project to Vercel
1. Log in to [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **Add New…** → **Project**.
3. Import your GitHub repository.

---

### Step 3.2: Configure Vercel Project Settings
In the Project Configuration screen:
1. **Framework Preset**: Select **Vite** (Vercel usually auto-detects this).
2. **Root Directory**: Click *Edit* and select **`frontend`**.
3. **Build Command**: `npm run build` (Default)
4. **Output Directory**: `dist` (Default)

---

### Step 3.3: Set Frontend Environment Variables on Vercel
Under the **Environment Variables** section, add:

| Key | Value | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `https://aurelius-backend.onrender.com/api/v1` | **Replace with your Render backend URL** |

---

### Step 3.4: Deploy
1. Click **Deploy**.
2. Vercel will build and publish your frontend within 45–60 seconds.
3. You will receive your live domain (e.g., `https://aurelius-sartorial.vercel.app`).
4. The pre-configured [frontend/vercel.json](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/frontend/vercel.json) guarantees that all client-side routes (`/shop`, `/product/:id`, `/cart`, `/checkout`, `/orders`) resolve cleanly with zero 404 errors on browser refresh.

---

## Part 4: Post-Deployment Verification & Sync

1. **Update Backend CORS**:
   Once you obtain your exact Vercel URL (e.g. `https://aurelius-sartorial.vercel.app`), add it to your Render Web Service environment variable:
   ```env
   CORS_ALLOWED_ORIGINS=https://aurelius-sartorial.vercel.app,http://localhost:3000
   ```
2. **Verify Live Storefront**:
   - Open your Vercel URL.
   - Browse the menswear collections (Suits, Linen Shirts, Chelsea Boots, Sweaters).
   - Test adding a tailored garment to the bag with size variant selection (S, M, L, XL, XXL).
   - Test instant checkout with Cash on Delivery (COD) or Business UPI QR.
   - Test the Admin Panel at `/admin` (or deploy the `admin/` directory as a separate project on Vercel using the exact same steps with Root Directory `admin`).

---

## Summary of Configured Files

| File | Purpose |
| :--- | :--- |
| [frontend/vercel.json](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/frontend/vercel.json) | Vercel SPA URL rewrites & immutable asset caching headers |
| [backend/Dockerfile](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/backend/Dockerfile) | Multi-stage Alpine containerization for Render with non-root security |
| [backend/.dockerignore](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/backend/.dockerignore) | Optimized build context ignoring targets and cache files |
| [backend/render.yaml](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/backend/render.yaml) | Render Infrastructure-as-Code Blueprint specification |
| [backend/pom.xml](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/backend/pom.xml) | Integrated PostgreSQL driver and Flyway migration plugins |
| [backend/src/main/resources/application.yml](file:///c:/Users/PALANI%20KATHIRVEL/OneDrive/Desktop/gadget/backend/src/main/resources/application.yml) | Dynamic `${PORT:8080}` binding and wildcard Vercel CORS support |
