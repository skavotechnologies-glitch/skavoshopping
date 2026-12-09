/**
 * TECHNOVA Admin Mock Backend & Centralized Local Database Synchronization
 * Directly synchronizes with customer website (Module 1) local database keys:
 * Ensures changes in products, stock, coupons, banners, and orders reflect instantly!
 */

const STORAGE_KEYS = {
  PRODUCTS: 'technova_products_v1',
  REVIEWS: 'technova_reviews_v1',
  USERS: 'technova_users_v1',
  ORDERS: 'technova_orders_v1',
  COUPONS: 'technova_coupons_v1',
  BANNERS: 'technova_banners_v1',
  INVENTORY_LOGS: 'technova_inventory_logs_v1',
  SETTINGS: 'technova_settings_v1',
  CATEGORIES: 'technova_categories_v1',
  BRANDS: 'technova_brands_v1',
};

// Seed initial admin data if missing
function initializeAdminData() {
  // Ensure Admin User exists
  const users = getStored(STORAGE_KEYS.USERS, []);
  const hasAdmin = users.some((u) => u.role === 'ROLE_ADMIN');
  if (!hasAdmin) {
    users.unshift({
      id: 'usr-admin-1',
      fullName: 'Palani Kathirvel (Lead Admin)',
      email: 'admin@technova.com',
      phone: '+91 98765 43210',
      role: 'ROLE_ADMIN',
      password: 'Admin@2026!',
      createdAt: '2026-01-01T00:00:00.000Z',
      status: 'ACTIVE',
    });
    setStored(STORAGE_KEYS.USERS, users);
  }

  // Seed coupons if missing
  if (!localStorage.getItem(STORAGE_KEYS.COUPONS)) {
    const initialCoupons = [
      {
        id: 'coup-1',
        code: 'TECH10',
        type: 'PERCENTAGE',
        value: 10,
        minOrderValue: 1000,
        maxDiscount: 5000,
        startDate: '2026-01-01',
        expiryDate: '2026-12-31',
        usageLimit: 500,
        usageCount: 142,
        isActive: true,
      },
      {
        id: 'coup-2',
        code: 'WELCOME500',
        type: 'FIXED',
        value: 500,
        minOrderValue: 2000,
        maxDiscount: 500,
        startDate: '2026-01-01',
        expiryDate: '2026-12-31',
        usageLimit: 1000,
        usageCount: 388,
        isActive: true,
      },
      {
        id: 'coup-3',
        code: 'PRO50',
        type: 'PERCENTAGE',
        value: 15,
        minOrderValue: 10000,
        maxDiscount: 3000,
        startDate: '2026-10-01',
        expiryDate: '2026-11-30',
        usageLimit: 200,
        usageCount: 89,
        isActive: true,
      },
    ];
    setStored(STORAGE_KEYS.COUPONS, initialCoupons);
  }

  // Seed settings if missing
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    const initialSettings = {
      storeName: 'TECHNOVA Electronics Retail',
      tagline: 'Discover Technology. Experience Innovation.',
      contactEmail: 'support@technova.com',
      contactPhone: '1800-555-8900',
      whatsappNumber: '+91 98765 43210',
      address: '42 Cyber City, Outer Ring Road, Phase 2, Bengaluru, Karnataka 560100',
      currency: 'INR',
      freeShippingThreshold: 1999,
      standardShippingFee: 99,
      taxRate: 18, // 18% GST included
      returnWindowDays: 7,
      allowGuestCheckout: true,
      allowCashOnDelivery: true,
      announcementBarText: '⚡ Free Express Delivery on orders over ₹1,999 + No-Cost EMI up to 12 months with leading cards!',
    };
    setStored(STORAGE_KEYS.SETTINGS, initialSettings);
  }

  // Seed inventory movement logs
  if (!localStorage.getItem(STORAGE_KEYS.INVENTORY_LOGS)) {
    const initialLogs = [
      {
        id: 'log-1',
        productId: 'prod-1',
        productTitle: 'Apple iPhone 16 Pro Max 256GB',
        sku: 'TN-APL-IP16PM-256',
        adjustment: +50,
        previousStock: 0,
        newStock: 50,
        reason: 'Initial Inbound Shipment',
        adminName: 'Palani Kathirvel',
        timestamp: '2026-10-01T10:00:00.000Z',
      },
      {
        id: 'log-2',
        productId: 'prod-11',
        productTitle: 'ASUS ROG Swift OLED PG32UCDM 32" 4K 240Hz Gaming Monitor',
        sku: 'TN-ASU-PG32UCDM',
        adjustment: -2,
        previousStock: 6,
        newStock: 4,
        reason: 'Fulfillment Order Allocation',
        adminName: 'Automated System',
        timestamp: '2026-11-10T14:30:00.000Z',
      },
    ];
    setStored(STORAGE_KEYS.INVENTORY_LOGS, initialLogs);
  }
}

initializeAdminData();

function getStored(key, fallback = []) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(e);
  }
}

export async function handleAdminMockRequest(config) {
  await new Promise((r) => setTimeout(r, 120)); // Realistic latency

  const url = config.url.replace(/^https?:\/\/[^/]+/, '');
  const method = (config.method || 'get').toUpperCase();
  const data = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {});
  const params = config.params || {};

  // Auth header verification
  const authHeader = config.headers?.Authorization;
  const token = authHeader ? authHeader.replace('Bearer ', '') : null;

  // 1. ADMIN AUTH LOGIN
  if (url.includes('/admin/auth/login') && method === 'POST') {
    const { email, password } = data;
    const users = getStored(STORAGE_KEYS.USERS, []);
    const adminUser = users.find((u) => u.email?.toLowerCase() === email?.toLowerCase() && u.role === 'ROLE_ADMIN');

    if (!adminUser || adminUser.password !== password) {
      return { status: 401, data: { message: 'Invalid admin credentials or unauthorized role access' } };
    }

    const { password: _, ...adminSafe } = adminUser;
    const adminToken = `admin-jwt-${adminUser.id}-${Date.now()}`;
    return {
      status: 200,
      data: {
        token: adminToken,
        role: 'ROLE_ADMIN',
        user: adminSafe,
        expiresIn: 3600000 * 8, // 8 hours
      },
    };
  }

  // 2. DASHBOARD OVERVIEW & KPIS
  if (url.includes('/admin/dashboard') && method === 'GET') {
    const products = getStored(STORAGE_KEYS.PRODUCTS, []);
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    const users = getStored(STORAGE_KEYS.USERS, []);

    const totalRevenue = orders
      .filter((o) => o.orderStatus !== 'CANCELLED')
      .reduce((acc, o) => acc + (o.totalPayable || 0), 0);
    const totalOrders = orders.length;
    const totalCustomers = users.filter((u) => u.role !== 'ROLE_ADMIN').length;
    const totalProducts = products.length;

    const pendingOrders = orders.filter((o) => ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(o.orderStatus)).length;
    const completedOrders = orders.filter((o) => o.orderStatus === 'DELIVERED').length;
    const cancelledOrders = orders.filter((o) => o.orderStatus === 'CANCELLED').length;
    const lowStockProducts = products.filter((p) => p.stockQuantity <= 5 || p.stockStatus === 'LOW_STOCK').length;

    // Daily Sales Chart Data (Past 7 Days)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const revenueByDay = days.map((day, i) => ({
      name: day,
      revenue: Math.round(180000 + i * 45000 + (totalRevenue % (i + 1) * 1200)),
      orders: 4 + i * 2,
    }));

    // Category Wise Revenue
    const categoryRevenue = [
      { name: 'Smartphones', value: 45 },
      { name: 'Laptops', value: 30 },
      { name: 'Audio & Earbuds', value: 12 },
      { name: 'Smartwatches', value: 8 },
      { name: 'Accessories', value: 5 },
    ];

    return {
      status: 200,
      data: {
        kpis: {
          totalRevenue,
          totalOrders,
          totalCustomers,
          totalProducts,
          pendingOrders,
          completedOrders,
          cancelledOrders,
          lowStockProducts,
        },
        revenueByDay,
        categoryRevenue,
        recentOrders: orders.slice(0, 5),
        lowStockAlerts: products.filter((p) => p.stockQuantity <= 5).slice(0, 4),
        topSellingProducts: products.slice(0, 4),
      },
    };
  }

  // 3. PRODUCT MANAGEMENT (CRUD)
  if (url.includes('/admin/products') && method === 'GET') {
    let list = [...getStored(STORAGE_KEYS.PRODUCTS, [])];
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter((p) => p.title.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q));
    }
    if (params.category && params.category !== 'all') {
      list = list.filter((p) => p.category?.slug === params.category);
    }
    if (params.brand && params.brand !== 'all') {
      list = list.filter((p) => p.brand?.slug === params.brand);
    }
    return { status: 200, data: list };
  }

  if (url.includes('/admin/products') && method === 'POST') {
    const products = getStored(STORAGE_KEYS.PRODUCTS, []);
    // Check duplicate SKU
    if (data.sku && products.some((p) => p.sku?.toLowerCase() === data.sku?.toLowerCase())) {
      return { status: 400, data: { message: `A product with SKU "${data.sku}" already exists` } };
    }
    if (Number(data.sellingPrice) <= 0) {
      return { status: 400, data: { message: 'Selling price must be greater than zero' } };
    }

    const newProduct = {
      id: `prod-${Date.now()}`,
      slug: data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      ...data,
      sellingPrice: Number(data.sellingPrice),
      originalPrice: Number(data.originalPrice || data.sellingPrice),
      stockQuantity: Number(data.stockQuantity || 10),
      stockStatus: Number(data.stockQuantity) > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      rating: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };

    products.unshift(newProduct);
    setStored(STORAGE_KEYS.PRODUCTS, products);

    // Record inventory log
    const logs = getStored(STORAGE_KEYS.INVENTORY_LOGS, []);
    logs.unshift({
      id: `log-${Date.now()}`,
      productId: newProduct.id,
      productTitle: newProduct.title,
      sku: newProduct.sku,
      adjustment: newProduct.stockQuantity,
      previousStock: 0,
      newStock: newProduct.stockQuantity,
      reason: 'Product Created / Initial Stock',
      adminName: 'Lead Admin',
      timestamp: new Date().toISOString(),
    });
    setStored(STORAGE_KEYS.INVENTORY_LOGS, logs);

    return { status: 201, data: newProduct };
  }

  // Edit Product
  const prodMatch = url.match(/\/admin\/products\/([^/]+)$/);
  if (prodMatch && method === 'PUT') {
    const pId = prodMatch[1];
    let products = getStored(STORAGE_KEYS.PRODUCTS, []);
    const idx = products.findIndex((p) => p.id === pId);
    if (idx === -1) return { status: 404, data: { message: 'Product not found' } };

    const oldStock = products[idx].stockQuantity || 0;
    const newStock = Number(data.stockQuantity ?? oldStock);

    products[idx] = {
      ...products[idx],
      ...data,
      stockQuantity: newStock,
      stockStatus: newStock > 5 ? 'IN_STOCK' : newStock > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK',
    };
    setStored(STORAGE_KEYS.PRODUCTS, products);

    // Record inventory log if stock changed
    if (oldStock !== newStock) {
      const logs = getStored(STORAGE_KEYS.INVENTORY_LOGS, []);
      logs.unshift({
        id: `log-${Date.now()}`,
        productId: pId,
        productTitle: products[idx].title,
        sku: products[idx].sku,
        adjustment: newStock - oldStock,
        previousStock: oldStock,
        newStock: newStock,
        reason: 'Manual Product Specification Edit',
        adminName: 'Lead Admin',
        timestamp: new Date().toISOString(),
      });
      setStored(STORAGE_KEYS.INVENTORY_LOGS, logs);
    }

    return { status: 200, data: products[idx] };
  }

  // Delete Product
  if (prodMatch && method === 'DELETE') {
    const pId = prodMatch[1];
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    // Prevent deletion if referenced in active pending orders
    const inActiveOrder = orders.some(
      (o) => !['DELIVERED', 'CANCELLED'].includes(o.orderStatus) && o.items?.some((it) => it.productId === pId)
    );
    if (inActiveOrder) {
      return {
        status: 400,
        data: {
          message: 'Cannot delete product: it is associated with pending or in-transit customer orders. Archive or de-activate it instead.',
        },
      };
    }

    let products = getStored(STORAGE_KEYS.PRODUCTS, []);
    products = products.filter((p) => p.id !== pId);
    setStored(STORAGE_KEYS.PRODUCTS, products);
    return { status: 200, data: { message: 'Product deleted permanently' } };
  }

  // 4. ORDER MANAGEMENT
  if (url.includes('/admin/orders') && method === 'GET') {
    let list = [...getStored(STORAGE_KEYS.ORDERS, [])];
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter((o) => o.id?.toLowerCase().includes(q) || o.customerInfo?.fullName?.toLowerCase().includes(q));
    }
    if (params.status && params.status !== 'ALL') {
      list = list.filter((o) => o.orderStatus === params.status);
    }
    return { status: 200, data: list };
  }

  // Update Order Status (Enforce valid transitions)
  const orderStatusMatch = url.match(/\/admin\/orders\/([^/]+)\/status$/);
  if (orderStatusMatch && method === 'PUT') {
    const oId = orderStatusMatch[1];
    const { nextStatus } = data;
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    const order = orders.find((o) => o.id === oId);
    if (!order) return { status: 404, data: { message: 'Order not found' } };

    const validProgression = {
      PENDING: ['CONFIRMED', 'CANCELLED'],
      CONFIRMED: ['PROCESSING', 'CANCELLED'],
      PROCESSING: ['PACKED', 'CANCELLED'],
      PACKED: ['SHIPPED', 'CANCELLED'],
      SHIPPED: ['OUT_FOR_DELIVERY', 'DELIVERED'],
      OUT_FOR_DELIVERY: ['DELIVERED'],
      DELIVERED: [], // Terminal state
      CANCELLED: [], // Terminal state
    };

    const allowed = validProgression[order.orderStatus] || [];
    if (!allowed.includes(nextStatus)) {
      return {
        status: 400,
        data: {
          message: `Illegal order status transition from "${order.orderStatus}" to "${nextStatus}".`,
        },
      };
    }

    order.orderStatus = nextStatus;
    if (nextStatus === 'DELIVERED') {
      order.paymentStatus = 'PAID'; // COD collected at door
    }

    // Append to tracking timeline
    order.trackingTimeline = order.trackingTimeline || [];
    order.trackingTimeline.push({
      status: `Status updated to ${nextStatus}`,
      time: new Date().toISOString(),
      completed: true,
      description: `Action performed by TECHNOVA Fulfillment Operations`,
    });

    setStored(STORAGE_KEYS.ORDERS, orders);
    return { status: 200, data: order };
  }

  // 5. CUSTOMER MANAGEMENT
  if (url.includes('/admin/customers') && method === 'GET') {
    const users = getStored(STORAGE_KEYS.USERS, []).filter((u) => u.role !== 'ROLE_ADMIN');
    const orders = getStored(STORAGE_KEYS.ORDERS, []);

    const enriched = users.map((u) => {
      const userOrders = orders.filter((o) => o.userId === u.id || o.customerInfo?.email === u.email);
      const totalSpent = userOrders
        .filter((o) => o.orderStatus !== 'CANCELLED')
        .reduce((sum, o) => sum + (o.totalPayable || 0), 0);

      const { password: _, ...safeUser } = u;
      return {
        ...safeUser,
        totalOrders: userOrders.length,
        totalSpent,
        status: u.status || 'ACTIVE',
      };
    });

    return { status: 200, data: enriched };
  }

  const custStatusMatch = url.match(/\/admin\/customers\/([^/]+)\/status$/);
  if (custStatusMatch && method === 'PUT') {
    const uId = custStatusMatch[1];
    const { status } = data; // 'ACTIVE' or 'SUSPENDED'
    const users = getStored(STORAGE_KEYS.USERS, []);
    const user = users.find((u) => u.id === uId);
    if (!user) return { status: 404, data: { message: 'Customer not found' } };

    user.status = status;
    setStored(STORAGE_KEYS.USERS, users);
    const { password: _, ...safeUser } = user;
    return { status: 200, data: safeUser };
  }

  // 6. INVENTORY MANAGEMENT & AUDIT LOGS
  if (url.includes('/admin/inventory/adjust') && method === 'POST') {
    const { productId, adjustment, reason } = data;
    const products = getStored(STORAGE_KEYS.PRODUCTS, []);
    const product = products.find((p) => p.id === productId);
    if (!product) return { status: 404, data: { message: 'Product not found' } };

    const previousStock = product.stockQuantity || 0;
    const newStock = Math.max(0, previousStock + Number(adjustment));
    product.stockQuantity = newStock;
    product.stockStatus = newStock > 5 ? 'IN_STOCK' : newStock > 0 ? 'LOW_STOCK' : 'OUT_OF_STOCK';
    setStored(STORAGE_KEYS.PRODUCTS, products);

    // Record movement
    const logs = getStored(STORAGE_KEYS.INVENTORY_LOGS, []);
    const newLog = {
      id: `log-${Date.now()}`,
      productId,
      productTitle: product.title,
      sku: product.sku,
      adjustment: Number(adjustment),
      previousStock,
      newStock,
      reason: reason || 'Manual Stock Correction',
      adminName: 'Lead Admin',
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    setStored(STORAGE_KEYS.INVENTORY_LOGS, logs);

    return { status: 200, data: { product, log: newLog } };
  }

  if (url.includes('/admin/inventory/logs') && method === 'GET') {
    return { status: 200, data: getStored(STORAGE_KEYS.INVENTORY_LOGS, []) };
  }

  // 7. COUPONS MANAGEMENT
  if (url.includes('/admin/coupons') && method === 'GET') {
    return { status: 200, data: getStored(STORAGE_KEYS.COUPONS, []) };
  }

  if (url.includes('/admin/coupons') && method === 'POST') {
    const coupons = getStored(STORAGE_KEYS.COUPONS, []);
    const codeUpper = (data.code || '').toUpperCase().trim();
    if (coupons.some((c) => c.code === codeUpper)) {
      return { status: 400, data: { message: `Coupon code "${codeUpper}" already exists` } };
    }

    const newCoupon = {
      id: `coup-${Date.now()}`,
      code: codeUpper,
      type: data.type || 'PERCENTAGE',
      value: Number(data.value),
      minOrderValue: Number(data.minOrderValue || 0),
      maxDiscount: Number(data.maxDiscount || 0),
      startDate: data.startDate,
      expiryDate: data.expiryDate,
      usageLimit: Number(data.usageLimit || 100),
      usageCount: 0,
      isActive: data.isActive !== false,
    };
    coupons.unshift(newCoupon);
    setStored(STORAGE_KEYS.COUPONS, coupons);
    return { status: 201, data: newCoupon };
  }

  const coupMatch = url.match(/\/admin\/coupons\/([^/]+)$/);
  if (coupMatch && method === 'DELETE') {
    const cId = coupMatch[1];
    let coupons = getStored(STORAGE_KEYS.COUPONS, []);
    coupons = coupons.filter((c) => c.id !== cId);
    setStored(STORAGE_KEYS.COUPONS, coupons);
    return { status: 200, data: { message: 'Coupon deleted' } };
  }

  // 8. REVIEW MODERATION
  if (url.includes('/admin/reviews') && method === 'GET') {
    const reviews = getStored(STORAGE_KEYS.REVIEWS, []);
    const products = getStored(STORAGE_KEYS.PRODUCTS, []);
    const enriched = reviews.map((r) => ({
      ...r,
      productTitle: products.find((p) => p.id === r.productId)?.title || 'Gadget Hardware',
      status: r.status || 'APPROVED',
    }));
    return { status: 200, data: enriched };
  }

  const revMatch = url.match(/\/admin\/reviews\/([^/]+)\/status$/);
  if (revMatch && method === 'PUT') {
    const rId = revMatch[1];
    const { status } = data; // 'APPROVED' or 'REJECTED'
    const reviews = getStored(STORAGE_KEYS.REVIEWS, []);
    const rev = reviews.find((r) => r.id === rId);
    if (!rev) return { status: 404, data: { message: 'Review not found' } };

    rev.status = status;
    setStored(STORAGE_KEYS.REVIEWS, reviews);
    return { status: 200, data: rev };
  }

  // 9. BANNER MANAGEMENT
  if (url.includes('/admin/banners') && method === 'GET') {
    const banners = getStored(STORAGE_KEYS.BANNERS, []);
    return { status: 200, data: banners };
  }

  if (url.includes('/admin/banners') && method === 'POST') {
    const banners = getStored(STORAGE_KEYS.BANNERS, []);
    const newBanner = {
      id: `b-${Date.now()}`,
      ...data,
      active: data.active !== false,
    };
    banners.unshift(newBanner);
    setStored(STORAGE_KEYS.BANNERS, banners);
    return { status: 201, data: newBanner };
  }

  const banMatch = url.match(/\/admin\/banners\/([^/]+)$/);
  if (banMatch && method === 'DELETE') {
    const bId = banMatch[1];
    let banners = getStored(STORAGE_KEYS.BANNERS, []);
    banners = banners.filter((b) => b.id !== bId);
    setStored(STORAGE_KEYS.BANNERS, banners);
    return { status: 200, data: { message: 'Banner removed' } };
  }

  // 10. STORE SETTINGS
  if (url.includes('/admin/settings') && method === 'GET') {
    return { status: 200, data: getStored(STORAGE_KEYS.SETTINGS, {}) };
  }

  if (url.includes('/admin/settings') && method === 'PUT') {
    const current = getStored(STORAGE_KEYS.SETTINGS, {});
    const updated = { ...current, ...data };
    setStored(STORAGE_KEYS.SETTINGS, updated);
    return { status: 200, data: updated };
  }

  // 11. ANALYTICS
  if (url.includes('/admin/analytics') && method === 'GET') {
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    const grossSales = orders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
    const discounts = orders.reduce((sum, o) => sum + (o.discount || 0), 0);
    const netRevenue = orders
      .filter((o) => o.orderStatus !== 'CANCELLED')
      .reduce((sum, o) => sum + (o.totalPayable || 0), 0);
    const refunds = orders
      .filter((o) => o.orderStatus === 'CANCELLED')
      .reduce((sum, o) => sum + (o.totalPayable || 0), 0);

    const paymentMethods = [
      { name: 'Razorpay UPI & Cards', value: 72 },
      { name: 'Cash on Delivery (COD)', value: 28 },
    ];

    const monthlySales = [
      { month: 'Jun', gross: 840000, net: 790000, orders: 42 },
      { month: 'Jul', gross: 960000, net: 910000, orders: 54 },
      { month: 'Aug', gross: 1120000, net: 1060000, orders: 68 },
      { month: 'Sep', gross: 1450000, net: 1380000, orders: 85 },
      { month: 'Oct', gross: 2100000, net: 1980000, orders: 124 },
      { month: 'Nov', gross: 2480000, net: 2360000, orders: 146 },
    ];

    return {
      status: 200,
      data: {
        grossSales,
        discounts,
        refunds,
        netRevenue,
        paymentMethods,
        monthlySales,
        cancellationRate: orders.length > 0 ? ((orders.filter((o) => o.orderStatus === 'CANCELLED').length / orders.length) * 100).toFixed(1) : 0,
      },
    };
  }

  return { status: 404, data: { message: `Route ${method} ${url} not found` } };
}

