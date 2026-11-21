# TECHNOVA — Customer Website (Module 1)
> **Tagline**: Discover Technology. Experience Innovation.

A premium, modern gadget e-commerce customer-facing website built with **React**, **Vite**, **Tailwind CSS**, **React Router**, **TanStack Query**, and **Zustand**. Designed for seamless integration with the **Module 3 Spring Boot REST Backend**.

---

## 🌟 Key Features

1. **Brand Design System**:
   - Palette inspired by Apple, Samsung & Croma:
     - Background: `#F8FAFC`
     - Primary: `#2563EB`
     - Dark: `#0F172A`
     - Accent: `#06B6D4`
     - White: `#FFFFFF`
   - Smooth glassmorphism (`backdrop-blur`), refined shadows, animations powered by **Framer Motion**.
   - Fully responsive down to 320px mobile screens with an accessible slide-out mobile drawer.

2. **Dynamic Home Page**:
   - Backend-driven promotional **Announcement Bar** with dismiss option.
   - Animated **Hero Carousel** with high-resolution gadget imagery, promotional tags, and direct CTA buttons.
   - Dynamic **Category Grid** featuring all 10 gadget categories (Smartphones, Laptops, Tablets, Smartwatches, Earbuds, Headphones, Speakers, Gaming Accessories, Computer Accessories, Smart Home Gadgets).
   - Dynamic **Showcase Sections**: Featured Flagships, Best Sellers, Limited Time Deals, New Arrivals.
   - **Authorized Global Brands** showcase (Apple, Samsung, Sony, Dell, Asus, Bose, etc.).
   - **Why Choose Us** value propositions (100% Genuine, Free Express Air Delivery, 7-Day Replacement, Secure Payments).
   - **Verified Customer Reviews** fetched dynamically.
   - **Interactive Newsletter** and comprehensive footer with quick links and policy disclosures.

3. **Complete Product Catalog & Filter Engine (`/shop`)**:
   - Full-text search with instant feedback.
   - Multi-facet filters: Category, Brand, Price Range (Min/Max inputs), Star Rating, and In-Stock toggle.
   - Synchronized **URL Query Parameters** (`?category=...&brand=...&sort=...&page=...`).
   - Dynamic sorting: Price (Low to High, High to Low), Customer Rating, and Newest Arrivals.
   - Spring Data Page format pagination with page counters and responsive buttons.
   - Interactive **Quick View Modal** for fast preview without leaving the catalog.

4. **Detailed Product Page (`/product/:id`)**:
   - Interactive image gallery with **cursor-tracking zoom**.
   - Detailed technical specifications table (RAM, storage, processor, display, battery, camera for phones; CPU, RAM, SSD, GPU, display, OS for laptops).
   - Variant picker supporting storage, colors, and hardware configurations.
   - Customer review submission form with instant verified badge.
   - Related gadgets carousel.
   - 1-Click "Buy Now" and "Add to Bag".

5. **Guest Shopping & Cart Management (`/cart`)**:
   - Complete shopping experience for guest users without forced registration.
   - LocalStorage guest cart stored in a versioned format (`technova_guest_cart_v1`).
   - Automatic merge with customer's server cart upon logging in without duplicating items.
   - Real-time backend price recalculation for subtotal, discount, shipping fee, and total payable.
   - Promotional coupon support (`TECH10` for 10% off, `WELCOME500` for ₹500 off).

6. **Multi-Step Checkout & Payment Gateway (`/checkout`)**:
   - Step 1: Contact Information (with prefill for logged-in users).
   - Step 2: Shipping Address (with saved address selector).
   - Step 3: Payment Method:
     - **Razorpay Online Payments** (UPI, Credit/Debit cards, NetBanking, No-Cost EMI) using backend-created order IDs and HMAC signature validation.
     - **Cash on Delivery (COD)** with OTP delivery verification.
   - Step 4: Order Review & Duplicate Submission Prevention.
   - Order confirmation and redirection to `/order-success/:orderId`.

7. **Customer Account & Tracking (`/profile`, `/orders`)**:
   - Customer profile details with inline editing.
   - Delivery address book (add, view, delete, set default).
   - Order history with status badges (`CONFIRMED`, `SHIPPED`, `DELIVERED`).
   - Live parcel satellite tracking timeline with chronological status updates.
   - Printable tax invoice format.
   - Change password and wishlist management.

8. **Informational & Policy Pages**:
   - About Us (`/about`)
   - Contact Us (`/contact`) with functional inquiry form, WhatsApp link, toll-free number, and address
   - FAQ (`/faq`) with interactive category accordions
   - Shipping Policy (`/shipping-policy`)
   - Return & Replacement Policy (`/return-policy`)
   - Privacy Policy (`/privacy-policy`)
   - Terms & Conditions (`/terms`)
   - 404 Not Found Page (`*`)

---

## 🛠️ Technology Stack

- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS with custom glassmorphism and animations
- **Routing**: React Router v6
- **State Management**:
  - `Zustand` (Cart state with versioned persistence, Auth state, Wishlist, Toast notifications)
  - `TanStack Query` (Server cache)
- **Forms & Validation**: React Hook Form with Zod schemas
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **HTTP Client**: Axios with centralized request/response interceptors

---

## 🚀 Getting Started

### 1. Environment Configuration

Create or modify `.env` in the `frontend/` directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_RAZORPAY_KEY_ID=rzp_test_technova12345
VITE_STORE_NAME=TECHNOVA
VITE_STORE_TAGLINE=Discover Technology. Experience Innovation.
```

### 2. Install Dependencies

```bash
cd frontend
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

The application runs at `http://localhost:3000`.

### 4. Build for Production

```bash
npm run build
npm run preview
```

---

## 🔐 Demo Credentials

To test customer flows without creating a new account:

- **Email**: `customer@technova.com`
- **Password**: `password123`
*(Or click "Continue as Guest" to test the full guest checkout flow!)*

---

## 🔌 Module 3 (Spring Boot Backend) Integration

The frontend expects the following REST endpoints from the backend:

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `GET /api/v1/products` (supports `search`, `category`, `brand`, `minPrice`, `maxPrice`, `rating`, `inStock`, `sort`, `page`, `size`)
- `GET /api/v1/products/:id`
- `GET /api/v1/products/featured`, `/best-sellers`, `/new-arrivals`, `/trending`, `/deals`
- `GET /api/v1/categories`
- `GET /api/v1/brands`
- `GET /api/v1/banners`
- `GET /api/v1/cart`, `POST /api/v1/cart/items`, `PUT /api/v1/cart/items/:id`, `DELETE /api/v1/cart/items/:id`, `DELETE /api/v1/cart/clear`, `POST /api/v1/cart/merge`, `POST /api/v1/cart/apply-coupon`
- `POST /api/v1/orders`, `GET /api/v1/orders`, `GET /api/v1/orders/:id`, `GET /api/v1/orders/:id/track`
- `POST /api/v1/payments/razorpay/create-order`, `POST /api/v1/payments/razorpay/verify`, `POST /api/v1/payments/cod`
- `GET /api/v1/customers/me/profile`, `PUT /api/v1/customers/me/profile`, `GET /api/v1/customers/me/addresses`, `POST /api/v1/customers/me/addresses`, `DELETE /api/v1/customers/me/addresses/:id`, `GET /api/v1/customers/me/wishlist`, `POST /api/v1/customers/me/wishlist/:id`

> **Seamless Fallback**: If the Spring Boot backend is offline or not yet booted, the frontend interceptor seamlessly routes requests through an internal mock engine backed by browser storage, ensuring that all UI actions, search, cart persistence, guest checkout, and profile features remain functional without breaking.

