const API_BASE = '/api';
const STATIC_PREFIX = '/static/';

export function normalizeImage(url) {
  if (!url) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/static/')) return url;
  if (url.startsWith('static/')) return `/${url}`;
  if (url.startsWith('/uploads/')) return `/static${url}`;
  if (url.startsWith('uploads/')) return `/static/${url}`;
  return `${STATIC_PREFIX}uploads/${url}`;
}

function getHeaders(includeJson = true) {
  const headers = {};
  const user = localStorage.getItem('elan_user');
  if (user) {
    try {
      const parsed = JSON.parse(user);
      if (parsed && parsed.id) {
        headers['X-User-ID'] = String(parsed.id);
      }
    } catch (_) {}
  }
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

async function request(path, options = {}) {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const isBodyJson = !isFormData && options.body && typeof options.body === 'string';
  const shouldIncludeJsonHeader = !isFormData && (
    options.headers?.['Content-Type'] ||
    (options.method && options.method !== 'GET' && options.method !== 'DELETE')
  );

  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(shouldIncludeJsonHeader && !isFormData),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const text = await response.text();
    let error = text;
    try { error = JSON.parse(text); } catch (_) {}
    throw new Error(error.error || error || `HTTP ${response.status}`);
  }
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

function mapProduct(p) {
  const images = (p.images && p.images.length > 0)
    ? p.images.map(normalizeImage)
    : [normalizeImage(p.image_url)];
  return {
    ...p,
    images,
    image: images[0],
    originalPrice: null,
    badge: p.isNew ? 'NEW' : null,
    trending: false,
  };
}

export const api = {
  normalizeImage,
  products: {
    list: async (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      const data = await request(`/products${qs ? `?${qs}` : ''}`);
      return (data || []).map(mapProduct);
    },
    detail: async (id) => {
      const data = await request(`/products/${id}`);
      return mapProduct(data);
    },
    categories: async () => {
      const data = await request('/products/categories');
      return data || [];
    },
  },
  auth: {
    login: (username, password) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      }),
    register: (data) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () => request('/auth/me'),
  },
  cart: {
    get: () => request('/cart'),
    add: (productId, quantity = 1) =>
      request('/cart', {
        method: 'POST',
        body: JSON.stringify({ product_id: productId, quantity }),
      }),
    update: (itemId, quantity) =>
      request(`/cart/${itemId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      }),
    remove: (itemId) =>
      request(`/cart/${itemId}`, { method: 'DELETE' }),
    clear: () =>
      request('/cart/clear', { method: 'POST' }),
  },
  orders: {
    list: () => request('/orders'),
    detail: (id) => request(`/orders/${id}`),
    create: (data) =>
      request('/orders', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
  admin: {
    listProducts: async (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      const data = await request(`/admin/products${qs ? `?${qs}` : ''}`);
      return (data || []).map(mapProduct);
    },
    createProduct: (data) => {
      const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
      return request('/admin/products', {
        method: 'POST',
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    updateProduct: (id, data) => {
      const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
      return request(`/admin/products/${id}`, {
        method: 'PUT',
        body: isFormData ? data : JSON.stringify(data),
      });
    },
    deleteProduct: (id) =>
      request(`/admin/products/${id}`, { method: 'DELETE' }),
    bulkDeleteProducts: (ids) =>
      request('/admin/products/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ ids }),
      }),
    updateStock: (id, stock) =>
      request(`/admin/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ stock }),
      }),
    adjustStockDelta: (id, delta) =>
      request(`/admin/products/${id}/stock`, {
        method: 'PATCH',
        body: JSON.stringify({ delta }),
      }),
    uploadImage: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      return request('/admin/upload', {
        method: 'POST',
        body: formData,
      });
    },
    stats: () => request('/admin/stats'),
    salesReport: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/admin/reports/sales${qs ? `?${qs}` : ''}`);
    },
    inventoryReport: () => request('/admin/reports/inventory'),
    categoriesList: () => request('/admin/categories'),
    orders: () => request('/admin/orders'),
    updateOrderStatus: (orderId, status, adminMessage) =>
      request(`/admin/orders/${orderId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status, admin_message: adminMessage }),
      }),
    customers: () => request('/admin/customers'),
  },
};

