# TECHNOVA — Retail Management Console (Module 2)
> **Tagline**: Retail Operations & Executive Telemetry Console

A secure, enterprise SaaS-style administrative dashboard for **TECHNOVA** built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, **React Hook Form**, and **Zod**.

---

## 🔐 Admin Authentication & Role Enforcement

- **Route**: `/admin/login`
- **Protected Paths**: All `/admin/*` routes require authenticated session with `ROLE_ADMIN`.
- **Default Provisioned Admin**:
  - **Email**: `admin@technova.com`
  - **Password**: `Admin@2026!`
  - **Role**: `ROLE_ADMIN`
- **Security Features**:
  - Public registration is prohibited and omitted.
  - Automatic session timeout tracking.
  - Dedicated `/admin/unauthorized` (403) access screen.
  - Never stores or displays raw database secrets or customer passwords.

---

## 🌟 Capabilities & Modules

1. **Dashboard Overview (`/admin/dashboard`)**:
   - 8 Real-time KPI Cards: Net Revenue, Gross Orders, Active Customers, Catalog Hardware, Pending Fulfillment, Completed Deliveries, Cancelled Orders, Low Stock Alert.
   - Interactive Recharts:
     - Daily Revenue Trajectory Area Chart.
     - Category Hardware Distribution Pie Chart.
   - Quick widgets: Recent store orders, low-stock alerts, quick PO restock actions.
   - Selectable global date ranges (Today, Last 7 Days, Last 30 Days, This Month, Year to Date).

2. **Product Catalog Management (`/admin/products`)**:
   - Complete CRUD operations (Add, Edit, Safe Delete, Archive).
   - Brand and Category selector.
   - Unique SKU enforcement and positive pricing validation.
   - Specifications editor, warranty configuration, and variant manager.
   - Featured, Bestseller, and New Arrival badges.
   - Safety checks: Prevents accidental deletion of products active in customer orders.

3. **Category & Brand Management (`/admin/categories`, `/admin/brands`)**:
   - Complete CRUD for departments and authorized tech OEMs.
   - Automatic deletion safeguard: Prohibits deleting categories or brands still referenced by catalog products.

4. **Order Management (`/admin/orders`)**:
   - Search by Order ID, customer name, or email. Filter by fulfillment status.
   - Strict status progression engine:
     `PENDING` ➔ `CONFIRMED` ➔ `PROCESSING` ➔ `PACKED` ➔ `SHIPPED` ➔ `OUT_FOR_DELIVERY` ➔ `DELIVERED`.
   - Prevents illegal status transitions (e.g. `DELIVERED` ➔ `PENDING`).
   - Detailed inspection modal with customer contact, shipping address, purchased items, and printable tax invoice.
   - Dedicated cancellation and refund workflow.

5. **Customer Management (`/admin/customers`)**:
   - View customer name, email, phone, registration date, total order count, and lifetime spend.
   - Account status toggle: Active / Suspended.
   - Zero exposure of credentials or password hashes.

6. **Inventory Auditing & Movements (`/admin/inventory`)**:
   - Live available stock tracking.
   - Low stock warnings and out-of-stock badges.
   - Manual stock adjustment modal with audit reasons (`RESTOCK`, `AUDIT_CORRECTION`, `DAMAGED`, `RETURN`).
   - Immutable stock movement audit log with timestamps and admin author signatures.

7. **Promotional Coupon Management (`/admin/coupons`)**:
   - Create Percentage (%) or Fixed Rupee (₹) discount campaigns.
   - Threshold limits (Min Order Value, Max Cap Discount, Usage limits).
   - Validity dates (Start and Expiry date validation).

8. **Review Moderation (`/admin/reviews`)**:
   - Review incoming customer product ratings and reviews.
   - Moderation actions: Approve or Reject against guidelines.

9. **Sales & Financial Analytics (`/admin/analytics`)**:
   - Reconciliation of Gross Sales, Promotional Discounts, Cancelled Refunds, and Net Revenue.
   - Interactive monthly sales comparative bar chart.
   - Payment method breakdown (Razorpay UPI/Cards vs COD).
   - Operational efficiency telemetry (Cancellation rate, AOV, SLA).
   - One-click **Export to CSV**.

10. **Store Settings & Policies (`/admin/settings`)**:
    - Business branding, store name, tagline.
    - Customer contact email, toll-free number, WhatsApp support.
    - Central warehouse address.
    - Free shipping threshold (₹1,999) and standard shipping fee.
    - Guest checkout and Cash on Delivery feature toggles.
    - Homepage announcement bar text.

11. **Homepage Banner Manager (`/admin/banners`)**:
    - Create, preview, and delete hero promotional carousel slides.
    - Synchronized with the customer website homepage in real-time.

---

## 🚀 Running the Admin Dashboard

```powershell
cd admin
npm run dev
```

The admin console starts at `http://localhost:3001`.

To build for production:

```powershell
npm run build
npm run preview
```

*(Builds in ~7s with code-split chunks for vendor, charts, icons, and query).*

