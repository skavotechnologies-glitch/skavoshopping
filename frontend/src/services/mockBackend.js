/**
 * Client-Side Spring Boot Fallback Engine & Local Storage Simulation
 * Strict adherence to Module 3 REST API contracts:
 * Handles requests seamlessly if backend is offline or during testing.
 */

import {
  INITIAL_BANNERS,
  CATEGORIES,
  BRANDS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
} from './mockData';

const STORAGE_KEYS = {
  PRODUCTS: 'technova_products_v1',
  REVIEWS: 'technova_reviews_v1',
  USERS: 'technova_users_v1',
  CURRENT_USER: 'technova_auth_user_v1',
  SERVER_CART: 'technova_server_cart_v1',
  ORDERS: 'technova_orders_v1',
  ADDRESSES: 'technova_addresses_v1',
  WISHLIST: 'technova_wishlist_v1',
};

// Seed initial data if not present
function initializeDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(INITIAL_REVIEWS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const demoUser = {
      id: 'usr-1',
      fullName: 'Palani Kathirvel',
      email: 'customer@technova.com',
      phone: '+91 98765 43210',
      role: 'ROLE_CUSTOMER',
      password: 'password123', // Demo account
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([demoUser]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ADDRESSES)) {
    const defaultAddresses = [
      {
        id: 'addr-1',
        userId: 'usr-1',
        fullName: 'Palani Kathirvel',
        phone: '+91 98765 43210',
        street: '42, Cyber Park Avenue, Phase 2',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560100',
        country: 'India',
        isDefault: true,
        type: 'Home',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.ADDRESSES, JSON.stringify(defaultAddresses));
  }
}

initializeDatabase();

function getStored(key, fallback = []) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch (e) {
    console.error(`Error reading ${key}`, e);
    return fallback;
  }
}

function setStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error writing ${key}`, e);
  }
}

/**
 * Recalculate cart pricing server-side
 */
function recalculateCart(items = [], couponCode = null) {
  const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  let subtotal = 0;

  const populatedItems = items.map((item, index) => {
    const prod = products.find((p) => p.id === item.productId || p.slug === item.productId);
    const variant = prod?.variants?.find((v) => v.id === item.variantId) || prod?.variants?.[0] || null;
    const unitPrice = variant ? variant.price : prod ? prod.sellingPrice : 0;
    const itemTotal = unitPrice * item.quantity;
    subtotal += itemTotal;

    return {
      id: item.id || `cart-item-${index + 1}`,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice,
      totalPrice: itemTotal,
      product: prod ? {
        id: prod.id,
        title: prod.title,
        slug: prod.slug,
        thumbnail: prod.thumbnail || prod.images[0],
        brand: prod.brand,
        sellingPrice: prod.sellingPrice,
        originalPrice: prod.originalPrice,
        stockQuantity: prod.stockQuantity,
      } : null,
      variant: variant ? {
        id: variant.id,
        name: variant.name,
        color: variant.color,
        storage: variant.storage,
        price: variant.price,
      } : null,
    };
  });

  // Calculate discount
  let discount = 0;
  if (couponCode) {
    const upper = couponCode.toUpperCase().trim();
    if (upper === 'TECH10') {
      discount = Math.round(subtotal * 0.10);
    } else if (upper === 'WELCOME500' && subtotal >= 2000) {
      discount = 500;
    } else if (upper === 'PRO50') {
      discount = Math.min(Math.round(subtotal * 0.15), 3000);
    }
  }

  // Free shipping threshold ₹1,999
  const shippingFee = subtotal > 1999 || subtotal === 0 ? 0 : 99;
  const totalPayable = Math.max(0, subtotal - discount + shippingFee);

  return {
    items: populatedItems,
    subtotal,
    discount,
    shippingFee,
    couponCode: discount > 0 ? couponCode : null,
    totalPayable,
    totalItems: populatedItems.reduce((acc, it) => acc + it.quantity, 0),
  };
}

/**
 * Handle Simulated Request
 */
export async function handleMockRequest(config) {
  // Add 100-300ms realistic network latency
  await new Promise((resolve) => setTimeout(resolve, 150));

  const url = config.url.replace(/^https?:\/\/[^/]+/, '');
  const method = (config.method || 'get').toUpperCase();
  const data = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {});
  const params = config.params || {};

  // Extract auth user if token present
  const authHeader = config.headers?.Authorization;
  const currentToken = authHeader ? authHeader.replace('Bearer ', '') : null;
  const users = getStored(STORAGE_KEYS.USERS);
  const currentUser = currentToken ? users.find((u) => u.id === currentToken || u.email === currentToken) || null : null;

  // --- BANNERS ---
  if (url.includes('/banners')) {
    return { status: 200, data: INITIAL_BANNERS };
  }

  // --- CATEGORIES ---
  if (url.includes('/categories')) {
    return { status: 200, data: CATEGORIES };
  }

  // --- BRANDS ---
  if (url.includes('/brands')) {
    return { status: 200, data: BRANDS };
  }

  // --- REVIEWS FOR A PRODUCT ---
  if (url.includes('/reviews') && method === 'GET') {
    const reviews = getStored(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
    const productId = params.productId;
    const filtered = productId ? reviews.filter((r) => r.productId === productId) : reviews;
    return { status: 200, data: filtered };
  }

  if (url.includes('/reviews') && method === 'POST') {
    const reviews = getStored(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
    const resolvedAuthor = currentUser?.fullName || data.reviewerName || data.userName || 'Verified Buyer';
    const newReview = {
      id: `rev-${Date.now()}`,
      productId: data.productId,
      authorName: resolvedAuthor,
      userName: resolvedAuthor,
      rating: Number(data.rating) || 5,
      title: data.title,
      comment: data.comment,
      createdAt: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0],
      verifiedPurchase: Boolean(currentUser),
      verified: Boolean(currentUser),
    };
    reviews.unshift(newReview);
    setStored(STORAGE_KEYS.REVIEWS, reviews);
    return { status: 201, data: newReview };
  }

  // --- PRODUCTS ---
  // Specific list endpoints
  if (url.includes('/products/featured')) {
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return { status: 200, data: products.filter((p) => p.isFeatured) };
  }
  if (url.includes('/products/best-sellers')) {
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return { status: 200, data: products.filter((p) => p.isBestSeller) };
  }
  if (url.includes('/products/new-arrivals')) {
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return { status: 200, data: products.filter((p) => p.isNewArrival) };
  }
  if (url.includes('/products/trending')) {
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return { status: 200, data: products.filter((p) => p.isTrending) };
  }
  if (url.includes('/products/deals')) {
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    return { status: 200, data: products.filter((p) => p.isDeal) };
  }

  // Product Details by ID or Slug
  const productDetailMatch = url.match(/\/products\/([a-zA-Z0-9_-]+)$/);
  if (productDetailMatch && method === 'GET') {
    const idOrSlug = productDetailMatch[1];
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const product = products.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (!product) {
      return { status: 404, data: { message: 'Product not found', timestamp: new Date() } };
    }
    // Get related products from same category
    const related = products.filter((p) => p.category?.slug === product.category?.slug && p.id !== product.id).slice(0, 4);
    return { status: 200, data: { ...product, relatedProducts: related } };
  }

  // General Products Catalog with full filters, search, sort, pagination
  if (url.includes('/products') && method === 'GET') {
    let list = [...getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)];

    // 1. Search Query
    if (params.search) {
      const q = params.search.toLowerCase().trim();
      list = list.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        p.brand?.name?.toLowerCase().includes(q) ||
        p.category?.name?.toLowerCase().includes(q) ||
        p.shortDescription?.toLowerCase().includes(q)
      );
    }

    // 2. Category Filter
    if (params.category && params.category !== 'all') {
      const cat = params.category.toLowerCase();
      list = list.filter((p) => p.category?.slug?.toLowerCase() === cat || p.category?.id?.toLowerCase() === cat);
    }

    // 3. Brand Filter
    if (params.brand && params.brand !== 'all') {
      const brandParam = Array.isArray(params.brand) ? params.brand : [params.brand];
      const brandsLower = brandParam.map((b) => b.toLowerCase());
      list = list.filter((p) => brandsLower.includes(p.brand?.slug?.toLowerCase()) || brandsLower.includes(p.brand?.name?.toLowerCase()));
    }

    // 4. Price Range
    if (params.minPrice !== undefined && params.minPrice !== '') {
      list = list.filter((p) => p.sellingPrice >= Number(params.minPrice));
    }
    if (params.maxPrice !== undefined && params.maxPrice !== '') {
      list = list.filter((p) => p.sellingPrice <= Number(params.maxPrice));
    }

    // 5. Rating Filter
    if (params.rating !== undefined && params.rating !== '' && Number(params.rating) > 0) {
      list = list.filter((p) => p.rating >= Number(params.rating));
    }

    // 6. Availability / In Stock
    if (params.inStock === true || params.inStock === 'true') {
      list = list.filter((p) => p.stockStatus === 'IN_STOCK' || p.stockQuantity > 0);
    }

    // 7. Sorting
    if (params.sort) {
      const [field, dir] = params.sort.split(',');
      const direction = (dir || 'asc').toLowerCase();
      list.sort((a, b) => {
        let valA = a[field] ?? a.sellingPrice;
        let valB = b[field] ?? b.sellingPrice;
        if (field === 'price') {
          valA = a.sellingPrice;
          valB = b.sellingPrice;
        }
        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    // 8. Pagination (Spring Data Page format)
    const page = Number(params.page || 0);
    const size = Number(params.size || 12);
    const totalElements = list.length;
    const totalPages = Math.ceil(totalElements / size) || 1;
    const startIndex = page * size;
    const pageContent = list.slice(startIndex, startIndex + size);

    return {
      status: 200,
      data: {
        content: pageContent,
        totalElements,
        totalPages,
        number: page,
        size,
        first: page === 0,
        last: page >= totalPages - 1,
        empty: pageContent.length === 0,
      },
    };
  }

  // --- AUTHENTICATION ---
  if (url.includes('/auth/login') && method === 'POST') {
    const { email, password } = data;
    const users = getStored(STORAGE_KEYS.USERS);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.password !== password) {
      return {
        status: 401,
        data: { message: 'Invalid email or password', timestamp: new Date() },
      };
    }

    const { password: _, ...userSafe } = user;
    const token = `jwt-${user.id}-${Date.now()}`;
    return {
      status: 200,
      data: {
        token,
        refreshToken: `ref-${Date.now()}`,
        user: userSafe,
      },
    };
  }

  if (url.includes('/auth/register') && method === 'POST') {
    const { fullName, email, phone, password } = data;
    const users = getStored(STORAGE_KEYS.USERS);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return {
        status: 400,
        data: { message: 'An account with this email already exists', timestamp: new Date() },
      };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      fullName,
      email,
      phone,
      password,
      role: 'ROLE_CUSTOMER',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    setStored(STORAGE_KEYS.USERS, users);

    const { password: _, ...userSafe } = newUser;
    const token = `jwt-${newUser.id}-${Date.now()}`;
    return {
      status: 201,
      data: {
        token,
        refreshToken: `ref-${Date.now()}`,
        user: userSafe,
      },
    };
  }

  if (url.includes('/auth/me') && method === 'GET') {
    if (!currentUser) {
      return { status: 401, data: { message: 'Unauthorized' } };
    }
    const { password: _, ...userSafe } = currentUser;
    return { status: 200, data: userSafe };
  }

  if (url.includes('/auth/logout') && method === 'POST') {
    return { status: 200, data: { message: 'Logged out successfully' } };
  }

  // --- CART (Server-side recalculation & persistence) ---
  if (url.includes('/cart/items') && method === 'POST') {
    const { productId, variantId, quantity = 1 } = data;
    const serverCart = getStored(STORAGE_KEYS.SERVER_CART, { items: [], couponCode: null });
    const existingIndex = serverCart.items.findIndex((i) => i.productId === productId && i.variantId === variantId);

    if (existingIndex > -1) {
      serverCart.items[existingIndex].quantity += quantity;
    } else {
      serverCart.items.push({
        id: `ci-${Date.now()}`,
        productId,
        variantId,
        quantity,
      });
    }

    const calculated = recalculateCart(serverCart.items, serverCart.couponCode);
    setStored(STORAGE_KEYS.SERVER_CART, calculated);
    return { status: 200, data: calculated };
  }

  if (url.includes('/cart/items') && method === 'PUT') {
    const itemIdMatch = url.match(/\/cart\/items\/([^/]+)$/);
    const itemId = itemIdMatch ? itemIdMatch[1] : null;
    const { quantity } = data;
    const serverCart = getStored(STORAGE_KEYS.SERVER_CART, { items: [], couponCode: null });

    const item = serverCart.items.find((i) => i.id === itemId);
    if (item) {
      item.quantity = Math.max(1, Number(quantity));
    }
    const calculated = recalculateCart(serverCart.items, serverCart.couponCode);
    setStored(STORAGE_KEYS.SERVER_CART, calculated);
    return { status: 200, data: calculated };
  }

  if (url.includes('/cart/items') && method === 'DELETE') {
    const itemIdMatch = url.match(/\/cart\/items\/([^/]+)$/);
    const itemId = itemIdMatch ? itemIdMatch[1] : null;
    const serverCart = getStored(STORAGE_KEYS.SERVER_CART, { items: [], couponCode: null });
    serverCart.items = serverCart.items.filter((i) => i.id !== itemId);

    const calculated = recalculateCart(serverCart.items, serverCart.couponCode);
    setStored(STORAGE_KEYS.SERVER_CART, calculated);
    return { status: 200, data: calculated };
  }

  if (url.includes('/cart/clear') && method === 'DELETE') {
    const emptyCart = recalculateCart([], null);
    setStored(STORAGE_KEYS.SERVER_CART, emptyCart);
    return { status: 200, data: emptyCart };
  }

  if (url.includes('/cart/apply-coupon') && method === 'POST') {
    const { code } = data;
    const serverCart = getStored(STORAGE_KEYS.SERVER_CART, { items: [], couponCode: null });
    const upper = (code || '').toUpperCase().trim();

    if (['TECH10', 'WELCOME500', 'PRO50'].includes(upper)) {
      serverCart.couponCode = upper;
      const calculated = recalculateCart(serverCart.items, upper);
      setStored(STORAGE_KEYS.SERVER_CART, calculated);
      return { status: 200, data: calculated };
    } else {
      return { status: 400, data: { message: 'Invalid or expired promotional coupon' } };
    }
  }

  if (url.includes('/cart/merge') && method === 'POST') {
    const guestItems = data.items || [];
    const serverCart = getStored(STORAGE_KEYS.SERVER_CART, { items: [], couponCode: null });

    guestItems.forEach((gItem) => {
      const match = serverCart.items.find((s) => s.productId === gItem.productId && s.variantId === gItem.variantId);
      if (match) {
        match.quantity = Math.max(match.quantity, gItem.quantity);
      } else {
        serverCart.items.push(gItem);
      }
    });

    const calculated = recalculateCart(serverCart.items, serverCart.couponCode);
    setStored(STORAGE_KEYS.SERVER_CART, calculated);
    return { status: 200, data: calculated };
  }

  if (url.includes('/cart') && method === 'GET') {
    const serverCart = getStored(STORAGE_KEYS.SERVER_CART, { items: [], couponCode: null });
    const calculated = recalculateCart(serverCart.items, serverCart.couponCode);
    return { status: 200, data: calculated };
  }

  // --- ORDERS & CHECKOUT ---
  if (url.includes('/orders') && method === 'POST') {
    const {
      customerInfo,
      guestName,
      guestEmail,
      guestPhone,
      shippingAddress,
      paymentMethod = 'RAZORPAY',
      transactionId,
      paymentProof,
      notes,
      items,
      couponCode,
    } = data;
    const calculated = recalculateCart(items, couponCode);
    const resolvedName = customerInfo?.fullName || guestName || shippingAddress?.fullName || 'Guest Customer';
    const resolvedEmail = customerInfo?.email || guestEmail || 'guest@aurelius.com';
    const resolvedPhone = customerInfo?.phone || guestPhone || shippingAddress?.phone || '';
    const orderNum = `AS-${Math.floor(100000 + Math.random() * 900000)}`;

    const newOrder = {
      id: orderNum,
      orderNumber: orderNum,
      userId: currentUser?.id || 'guest',
      customerInfo: {
        fullName: resolvedName,
        email: resolvedEmail,
        phone: resolvedPhone,
      },
      customerName: resolvedName,
      customerEmail: resolvedEmail,
      customerPhone: resolvedPhone,
      shippingAddress,
      paymentMethod, // 'RAZORPAY', 'UPI_QR', or 'COD'
      paymentStatus: paymentMethod === 'COD' || paymentMethod === 'RAZORPAY' ? 'PENDING' : 'PENDING',
      orderStatus: paymentMethod === 'COD' ? 'CONFIRMED' : 'PENDING',
      transactionId: transactionId || null,
      paymentProof: paymentProof || null,
      notes: notes || '',
      items: calculated.items,
      subtotal: calculated.subtotal,
      shippingFee: calculated.shippingFee,
      discount: calculated.discount,
      couponCode: calculated.couponCode,
      totalPayable: calculated.totalPayable,
      totalAmount: calculated.totalPayable,
      razorpayKeyId: 'rzp_test_TfxHIvOznr6zIN',
      createdAt: new Date().toISOString(),
      trackingNumber: `EXP-${Math.floor(10000000 + Math.random() * 90000000)}`,
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      trackingTimeline: [
        { status: 'Order Placed', time: new Date().toISOString(), completed: true, description: 'Order initialized with AURELIUS SARTORIAL' },
        { status: 'Atelier Quality Check', time: new Date(Date.now() + 3600000).toISOString(), completed: paymentMethod === 'COD', description: 'Garments pressed and inspected' },
        { status: 'Handed to Courier (Air Express)', time: 'Pending dispatch', completed: false, description: 'Assigned to white-glove express courier' },
        { status: 'Out for Delivery', time: 'Pending', completed: false, description: 'Courier partner will contact recipient' },
        { status: 'Delivered', time: 'Estimated within 48h', completed: false, description: 'Signature / OTP verification required at delivery' },
      ],
    };

    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    orders.unshift(newOrder);
    setStored(STORAGE_KEYS.ORDERS, orders);

    if (paymentMethod !== 'RAZORPAY') {
      setStored(STORAGE_KEYS.SERVER_CART, recalculateCart([], null));
    }

    return { status: 201, data: newOrder };
  }

  // Track order by ID
  const trackMatch = url.match(/\/orders\/([^/]+)\/track$/);
  if (trackMatch && method === 'GET') {
    const orderId = trackMatch[1];
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { status: 404, data: { message: 'Order not found' } };
    return {
      status: 200,
      data: {
        orderId: order.id,
        trackingNumber: order.trackingNumber,
        orderStatus: order.orderStatus,
        estimatedDelivery: order.estimatedDelivery,
        timeline: order.trackingTimeline,
      },
    };
  }

  // Get specific order
  const orderDetailMatch = url.match(/\/orders\/([^/]+)$/);
  if (orderDetailMatch && method === 'GET') {
    const orderId = orderDetailMatch[1];
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { status: 404, data: { message: 'Order not found' } };
    return { status: 200, data: order };
  }

  // List customer orders
  if (url.includes('/orders') && method === 'GET') {
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    if (currentUser) {
      return { status: 200, data: orders.filter((o) => o.userId === currentUser.id || o.customerInfo?.email === currentUser.email) };
    }
    return { status: 200, data: orders.slice(0, 5) };
  }

  // --- PAYMENTS ---
  if (url.includes('/payments/razorpay/create-order') && method === 'POST') {
    const { amount = 0, currency = 'INR', orderNumber, receipt } = data;
    return {
      status: 200,
      data: {
        razorpayOrderId: null,
        serverOrderCreated: false,
        orderNumber: orderNumber || receipt || `rcpt_${Date.now()}`,
        amount: Number(amount),
        amountInPaise: Math.round(Number(amount) * 100),
        currency,
        keyId: 'rzp_test_TfxHIvOznr6zIN',
      },
    };
  }

  if (url.includes('/payments/razorpay/verify') && method === 'POST') {
    const { orderNumber, razorpayPaymentId } = data;
    const orders = getStored(STORAGE_KEYS.ORDERS, []);
    const idx = orders.findIndex((o) => o.orderNumber === orderNumber || o.id === orderNumber);
    if (idx > -1) {
      orders[idx].paymentStatus = 'CAPTURED';
      orders[idx].orderStatus = 'CONFIRMED';
      orders[idx].transactionId = razorpayPaymentId || orders[idx].transactionId;
      setStored(STORAGE_KEYS.ORDERS, orders);
    }
    setStored(STORAGE_KEYS.SERVER_CART, recalculateCart([], null));
    return {
      status: 200,
      data: {
        verified: true,
        message: 'Payment verified successfully via Razorpay gateway',
        paymentId: razorpayPaymentId || `pay_${Date.now()}`,
      },
    };
  }

  if (url.includes('/payments/cod') && method === 'POST') {
    return {
      status: 200,
      data: {
        verified: true,
        message: 'Cash on Delivery order confirmed with OTP verification on delivery',
      },
    };
  }

  // --- CUSTOMER PROFILE & ADDRESSES ---
  if (url.includes('/customers/me/profile') && method === 'GET') {
    if (!currentUser) return { status: 401, data: { message: 'Unauthorized' } };
    const { password: _, ...userSafe } = currentUser;
    return { status: 200, data: userSafe };
  }

  if (url.includes('/customers/me/profile') && method === 'PUT') {
    if (!currentUser) return { status: 401, data: { message: 'Unauthorized' } };
    const users = getStored(STORAGE_KEYS.USERS);
    const idx = users.findIndex((u) => u.id === currentUser.id);
    if (idx > -1) {
      users[idx] = { ...users[idx], ...data };
      setStored(STORAGE_KEYS.USERS, users);
      const { password: _, ...userSafe } = users[idx];
      return { status: 200, data: userSafe };
    }
  }

  if (url.includes('/customers/me/addresses') && method === 'GET') {
    const addresses = getStored(STORAGE_KEYS.ADDRESSES, []);
    const userAddresses = currentUser ? addresses.filter((a) => a.userId === currentUser.id) : addresses;
    return { status: 200, data: userAddresses };
  }

  if (url.includes('/customers/me/addresses') && method === 'POST') {
    const addresses = getStored(STORAGE_KEYS.ADDRESSES, []);
    const newAddress = {
      id: `addr-${Date.now()}`,
      userId: currentUser?.id || 'guest',
      ...data,
      isDefault: data.isDefault || addresses.length === 0,
    };
    if (newAddress.isDefault) {
      addresses.forEach((a) => { if (a.userId === newAddress.userId) a.isDefault = false; });
    }
    addresses.push(newAddress);
    setStored(STORAGE_KEYS.ADDRESSES, addresses);
    return { status: 201, data: newAddress };
  }

  const deleteAddrMatch = url.match(/\/customers\/me\/addresses\/([^/]+)$/);
  if (deleteAddrMatch && method === 'DELETE') {
    const addrId = deleteAddrMatch[1];
    let addresses = getStored(STORAGE_KEYS.ADDRESSES, []);
    addresses = addresses.filter((a) => a.id !== addrId);
    setStored(STORAGE_KEYS.ADDRESSES, addresses);
    return { status: 200, data: { message: 'Address removed' } };
  }

  // --- WISHLIST ---
  if (url.includes('/customers/me/wishlist') && method === 'GET') {
    const wishlistIds = getStored(STORAGE_KEYS.WISHLIST, ['prod-1', 'prod-5']);
    const products = getStored(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
    return { status: 200, data: wishlistProducts };
  }

  if (url.includes('/customers/me/wishlist') && method === 'POST') {
    const { productId } = data;
    let wishlistIds = getStored(STORAGE_KEYS.WISHLIST, []);
    if (!wishlistIds.includes(productId)) {
      wishlistIds.push(productId);
      setStored(STORAGE_KEYS.WISHLIST, wishlistIds);
    }
    return { status: 200, data: { success: true, wishlist: wishlistIds } };
  }

  const deleteWishlistMatch = url.match(/\/customers\/me\/wishlist\/([^/]+)$/);
  if (deleteWishlistMatch && method === 'DELETE') {
    const productId = deleteWishlistMatch[1];
    let wishlistIds = getStored(STORAGE_KEYS.WISHLIST, []);
    wishlistIds = wishlistIds.filter((id) => id !== productId);
    setStored(STORAGE_KEYS.WISHLIST, wishlistIds);
    return { status: 200, data: { success: true, wishlist: wishlistIds } };
  }

  // Default 404 response
  return {
    status: 404,
    data: { message: `Route ${method} ${url} not found`, timestamp: new Date() },
  };
}

