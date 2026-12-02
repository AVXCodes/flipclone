const TOKEN_KEY = 'fk_auth_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/auth/me'),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getProductById: (id) => request(`/products/${id}`),
  postReview: (productId, payload) =>
    request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Cart
  getCart: () => request('/cart'),
  addToCart: (productId, quantity = 1, savedForLater = false) =>
    request('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity, savedForLater }),
    }),
  syncCart: (items, savedItems) =>
    request('/cart/sync', {
      method: 'POST',
      body: JSON.stringify({ items, savedItems }),
    }),
  updateCartItem: (payload) =>
    request('/cart/update', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  removeCartItem: (itemId, savedForLater) =>
    request(
      `/cart/${itemId}${savedForLater !== undefined ? `?savedForLater=${savedForLater}` : ''}`,
      { method: 'DELETE' }
    ),

  // Orders
  createOrder: (payload) =>
    request('/orders/create', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyOrders: () => request('/orders/my-orders'),

  // Razorpay Payments
  createPaymentOrder: (amount) =>
    request('/payment/create-order', {
      method: 'POST',
      body: JSON.stringify({ amount }),
    }),
  verifyPayment: (payload) =>
    request('/payment/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Seller Hub APIs
  getSellerStats: () => request('/seller/stats'),
  getSellerProducts: () => request('/seller/products'),
  createSellerProduct: (payload) =>
    request('/seller/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSellerProduct: (id, payload) =>
    request(`/seller/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteSellerProduct: (id) =>
    request(`/seller/products/${id}`, {
      method: 'DELETE',
    }),
  getSellerOrders: () => request('/seller/orders'),
  updateSellerOrderStatus: (id, payload) =>
    request(`/seller/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  uploadSellerImages: async (files) => {
    const token = getAuthToken();
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append('images', file);
    });
    const res = await fetch(`${API_BASE}/api/seller/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Image upload failed');
    return data;
  },
};
