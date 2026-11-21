# TECHNOVA — Module 3: Spring Boot Backend & Database

**Discover Technology. Experience Innovation.**

This is **MODULE 3** of the TECHNOVA platform: an enterprise-grade Java 21 / Spring Boot 3 REST API backend powering both the customer-facing storefront (**Module 1**) and the retail management console (**Module 2**).

---

## 1. Technology Stack

- **Java Version**: Java 21+ (Java 23 verified)
- **Framework**: Spring Boot 3.3.5
- **Security**: Spring Security 6 with stateless JWT authentication & HttpOnly cookie support
- **Persistence**: Spring Data JPA & Hibernate with MySQL and H2 in-memory dev fallback
- **Database Migrations**: Flyway (`V1__init_schema.sql`, `V2__seed_initial_data.sql`)
- **API Documentation**: SpringDoc OpenAPI 3 / Swagger UI (`/swagger-ui.html`)
- **Payment Processing**: Razorpay Java SDK with HMAC-SHA256 signature verification & webhooks
- **Media Assets**: Cloudinary SDK for secure product gallery management
- **Telemetry & Health**: Spring Boot Actuator (`/actuator/health`, `/actuator/metrics`)
- **Testing**: JUnit 5, Mockito, Spring Security Test, MockMvc

---

## 2. Architecture & Layering

```
backend/
├── pom.xml
├── mvnw.cmd / mvnw
├── .env.example
├── src/main/resources/
│   ├── application.yml              # Base & production MySQL config
│   ├── application-dev.yml          # Zero-setup H2 dev mode
│   └── db/migration/
│       ├── V1__init_schema.sql      # Normalized DDL (Identity, Catalog, Shopping, Orders, Payments, Logs)
│       └── V2__seed_initial_data.sql# Flagship products, brands, coupons, banners, roles, seed users
└── src/main/java/com/technova/
    ├── config/                      # SecurityConfig, CorsConfig, OpenApiConfig, CloudinaryConfig, DataInitializer
    ├── security/                    # JwtTokenProvider, JwtAuthenticationFilter, UserPrincipal
    ├── common/                      # ApiResponse<T>, PagedResponse<T>, GlobalExceptionHandler
    ├── user/                        # User, Role, Address, PasswordResetToken
    ├── auth/                        # Register, Login, Logout, Forgot & Reset Password
    ├── category/                    # 10 flagship hardware categories
    ├── brand/                       # 10 top technology brands
    ├── product/                     # Multi-facet filtered catalog, variants, images, specs
    ├── cart/                        # Server recalculated cart, guest-to-user merge, coupon engine
    ├── wishlist/                    # Customer saved items
    ├── order/                       # Atomic checkout, inventory deduction, tracking, cancellation
    ├── payment/                     # Razorpay order generation, HMAC verification, COD, refunds
    ├── inventory/                   # Atomic transactions, stock adjustments, audit logs
    ├── coupon/                      # Percentage & fixed discounts, max caps, usage limits
    ├── review/                      # Customer ratings & moderation queue
    ├── banner/                      # Hero showcase carousel
    └── admin/                       # KPI telemetry, store settings, audit trail
```

---

## 3. Getting Started

### Prerequisites
- JDK 21 or higher (`java -version`)
- Maven (or use included `mvnw.cmd` / `./mvnw`)
- MySQL 8.0 (optional: if MySQL is not running, the application runs seamlessly in `dev` profile using in-memory H2 with full MySQL dialect compatibility)

### Running the Backend

#### Windows:
```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

#### macOS / Linux:
```bash
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

The server will start on **`http://localhost:8080`**.

---

## 4. Default Seed Credentials

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@technova.com` | `Admin@2026!` | Full Admin Console & APIs (`/api/v1/admin/*`) |
| **Demo Customer** | `customer@technova.com` | `password123` | Storefront Shopping, Orders, Wishlist, Profile |

---

## 5. API Documentation & Endpoints

- **Interactive Swagger UI**: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **OpenAPI JSON Spec**: [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)
- **Actuator Health**: [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

### Customer Endpoints (`/api/v1/*`)
- `POST /api/v1/auth/register`, `/login`, `/logout`, `/forgot-password`, `/reset-password`, `GET /me`
- `GET /api/v1/products` (Filters: `search`, `category`, `brand`, `minPrice`, `maxPrice`, `rating`, `inStock`, `sort`, `page`, `size`)
- `GET /api/v1/products/{idOrSlug}`
- `GET /api/v1/products/featured`, `/best-sellers`, `/new-arrivals`, `/deals`
- `GET /api/v1/categories`, `GET /api/v1/brands`, `GET /api/v1/banners`
- `GET /api/v1/cart`, `POST /cart/items`, `PATCH /cart/items/{id}`, `DELETE /cart/items/{id}`, `POST /cart/merge`
- `POST /api/v1/orders` (customer checkout), `POST /orders/guest` (guest checkout)
- `GET /api/v1/orders`, `GET /orders/{idOrNumber}`, `GET /orders/{idOrNumber}/track`, `POST /orders/{id}/cancel`
- `POST /api/v1/payments/razorpay/create-order`, `POST /payments/razorpay/verify`, `POST /payments/cod`
- `POST /api/v1/coupons/validate`
- `GET|POST /api/v1/customers/me/profile`, `/addresses`, `/wishlist`

### Admin Endpoints (`/api/v1/admin/*`)
- `GET /api/v1/admin/dashboard` (Live KPI telemetry, revenue series, category distribution, recent orders)
- `GET|POST|PUT|DELETE /api/v1/admin/products`
- `GET|POST|PUT|DELETE /api/v1/admin/categories`
- `GET|POST|PUT|DELETE /api/v1/admin/brands`
- `GET /api/v1/admin/orders`, `PATCH /orders/{id}/status`, `PUT /orders/{id}/cancel`, `POST /orders/{id}/refund`
- `GET /api/v1/admin/customers`, `PUT /customers/{id}/status`
- `GET /api/v1/admin/inventory`, `POST /inventory/adjustments`, `GET /inventory/logs`
- `GET|POST|PUT|DELETE /api/v1/admin/coupons`
- `GET|PUT|DELETE /api/v1/admin/reviews`
- `GET|POST|PUT|DELETE /api/v1/admin/banners`
- `GET|PUT /api/v1/admin/settings`
- `POST /api/v1/admin/media/upload` (Cloudinary multipart upload)

---

## 6. Running Automated Tests

Execute all unit and integration tests with:

```bash
.\mvnw.cmd test
```

Tests verify:
- Cryptographic HMAC-SHA256 Razorpay signature calculation and verification
- Coupon engine discount caps, minimum order rules, and expiration logic
- Customer registration and BCrypt password encryption
- Duplicate email and duplicate SKU conflict handling
- Atomic order stock deduction and order cancellation restock
- Role-based authorization and public vs protected endpoint security filters

