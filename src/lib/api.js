const TOKEN_KEY = 'snowtop_admin_token';
const USER_KEY = 'snowtop_admin_user';

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
}

export function getStoredAdminUser() {
  try {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(token, user, remember = true) {
  clearAdminSession();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
  store.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAdminSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    method,
    headers,
    cache: method === 'GET' ? 'no-store' : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok) {
    const message = payload?.error || payload?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return payload;
}

export async function fetchStorefrontBootstrap() {
  const [categories, products, storefront] = await Promise.all([
    apiRequest('/api/categories'),
    apiRequest('/api/products'),
    apiRequest('/api/storefront')
  ]);
  return {
    categories,
    products,
    heroCards: storefront.hero_cards || [],
    runwayKits: storefront.runway_kits || [],
    exploreCategories: storefront.explore_categories || [],
    testimonials: storefront.testimonials || [],
    faqs: storefront.faqs || [],
    settings: storefront.settings || {},
    versions: storefront.versions || null
  };
}

export function fetchStorefrontSyncMeta() {
  return apiRequest('/api/storefront/sync-meta');
}

export function fetchStorefrontSection(resource) {
  return apiRequest(`/api/storefront/${resource}`);
}

const SYNC_CHANNEL_NAME = 'snowtop_storefront_sync';
const SYNC_STORAGE_KEY = 'snowtop_storefront_sync_evt';

export function notifyStorefrontSectionUpdated(section) {
  if (!section || typeof window === 'undefined') return;
  const payload = { section, ts: Date.now() };
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {
    // Ignore channel errors in restricted browsing contexts
  }
  try {
    window.localStorage?.setItem(SYNC_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function subscribeStorefrontUpdates(onSectionUpdate) {
  if (typeof window === 'undefined' || typeof onSectionUpdate !== 'function') {
    return () => {};
  }

  let channel = null;
  const handlePayload = (payload) => {
    if (payload?.section) {
      onSectionUpdate(payload.section);
    }
  };

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = (event) => handlePayload(event?.data);
    }
  } catch {
    channel = null;
  }

  const handleStorage = (event) => {
    if (event.key !== SYNC_STORAGE_KEY || !event.newValue) return;
    try {
      handlePayload(JSON.parse(event.newValue));
    } catch {
      // Ignore malformed storage payload
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close error
      }
    }
  };
}

export const Api = {
  // Public Storefront & Forms
  getHealth: () => apiRequest('/api/health'),
  getProductById: (id) => apiRequest(`/api/products/${id}`),
  createOrder: (data) => apiRequest('/api/orders', { method: 'POST', body: data }),
  submitInquiry: (data) => apiRequest('/api/contact', { method: 'POST', body: data }),
  submitArtworkQuote: (data) => apiRequest('/api/artwork', { method: 'POST', body: data }),
  uploadImage: (filename, data) => apiRequest('/api/upload', { method: 'POST', body: { filename, data } }),

  // Admin Auth
  login: (identifier, password) =>
    apiRequest('/api/auth/login', { method: 'POST', body: { email: identifier, password } }),
  verifySession: () => apiRequest('/api/auth/verify', { auth: true }),
  changePassword: (current_password, new_password) =>
    apiRequest('/api/auth/change-password', { method: 'POST', body: { current_password, new_password }, auth: true }),

  // Admin Dashboard & Telemetry
  getStats: () => apiRequest('/api/stats', { auth: true }),

  // Admin Categories & Subcategories
  getAdminCategories: () => apiRequest('/api/categories?include_inactive=1', { auth: true }),
  createCategory: (data) => apiRequest('/api/categories', { method: 'POST', body: data, auth: true }),
  updateCategory: (id, data) => apiRequest(`/api/categories/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteCategory: (id) => apiRequest(`/api/categories/${id}`, { method: 'DELETE', auth: true }),
  createSubcategory: (categoryId, data) =>
    apiRequest(`/api/categories/${categoryId}/subcategories`, { method: 'POST', body: data, auth: true }),
  updateSubcategory: (subId, data) =>
    apiRequest(`/api/categories/subcategories/${subId}`, { method: 'PUT', body: data, auth: true }),
  deleteSubcategory: (subId) =>
    apiRequest(`/api/categories/subcategories/${subId}`, { method: 'DELETE', auth: true }),

  // Admin Products
  getAdminProducts: () => apiRequest('/api/products?include_inactive=1', { auth: true }),
  createProduct: (data) => apiRequest('/api/products', { method: 'POST', body: data, auth: true }),
  updateProduct: (id, data) => apiRequest(`/api/products/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteProduct: (id) => apiRequest(`/api/products/${id}`, { method: 'DELETE', auth: true }),

  // Admin Storefront CMS Collections (hero-cards, runway-kits, explore-categories, testimonials, faqs)
  getAdminStorefront: () => apiRequest('/api/storefront?include_inactive=1', { auth: true }),
  getAdminStorefrontResource: (resource) =>
    apiRequest(`/api/storefront/${resource}?include_inactive=1`, { auth: true }),
  createStorefrontItem: (resource, data) =>
    apiRequest(`/api/storefront/${resource}`, { method: 'POST', body: data, auth: true }),
  updateStorefrontItem: (resource, id, data) =>
    apiRequest(`/api/storefront/${resource}/${id}`, { method: 'PUT', body: data, auth: true }),
  deleteStorefrontItem: (resource, id) =>
    apiRequest(`/api/storefront/${resource}/${id}`, { method: 'DELETE', auth: true }),

  // Admin Orders, Inquiries & Artwork Requests
  getOrders: () => apiRequest('/api/orders', { auth: true }),
  updateOrderStatus: (id, data) => apiRequest(`/api/orders/${id}/status`, { method: 'PATCH', body: data, auth: true }),
  deleteOrder: (id) => apiRequest(`/api/orders/${id}`, { method: 'DELETE', auth: true }),
  getInquiries: () => apiRequest('/api/contact', { auth: true }),
  replyInquiry: (id, reply_notes) =>
    apiRequest(`/api/contact/${id}/reply`, { method: 'PATCH', body: { reply_notes }, auth: true }),
  deleteInquiry: (id) => apiRequest(`/api/contact/${id}`, { method: 'DELETE', auth: true }),
  getArtworkRequests: () => apiRequest('/api/artwork', { auth: true }),
  updateArtworkStatus: (id, status) =>
    apiRequest(`/api/artwork/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
  deleteArtworkRequest: (id) => apiRequest(`/api/artwork/${id}`, { method: 'DELETE', auth: true }),

  // Admin Settings
  updateSettings: (data) => apiRequest('/api/settings', { method: 'PUT', body: data, auth: true })
};
