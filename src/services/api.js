const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),

  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'All') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },

  getFilterMeta: () => request('/products/filters'),

  getProductBySlug: (slugOrId) => request(`/products/${encodeURIComponent(slugOrId)}`),

  getCart: (sessionId) => request(`/cart/${encodeURIComponent(sessionId)}`),

  addToCart: (sessionId, item) =>
    request('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ sessionId, item }),
    }),

  updateCartItem: (sessionId, payload) =>
    request(`/cart/${encodeURIComponent(sessionId)}/item`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  removeCartItem: (sessionId, payload) =>
    request(`/cart/${encodeURIComponent(sessionId)}/item`, {
      method: 'DELETE',
      body: JSON.stringify(payload),
    }),

  applyPromo: (sessionId, code) =>
    request(`/cart/${encodeURIComponent(sessionId)}/promo`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  createOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
