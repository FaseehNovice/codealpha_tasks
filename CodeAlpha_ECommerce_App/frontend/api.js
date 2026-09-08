const API_BASE = "http://localhost:5000/api";

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  let payload = null;
  try {
    payload = await res.json();
  } catch (_) {
    
  }

  if (!res.ok) {
    const message =
      (payload && (payload.message || payload.error)) ||
      `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }

  return payload;
}

const api = {
  auth: {
    register: (name, email, password) =>
      request("/auth/register", { method: "POST", body: { name, email, password } }),
    login: (email, password) =>
      request("/auth/login", { method: "POST", body: { email, password } }),
    logout: () => request("/auth/logout", { method: "POST" }),
  },
  products: {
    list: () => request("/products"),
    byCategory: (categoryId) => request(`/products/categories/${categoryId}`),
    get: (id) => request(`/products/${id}`),
  },
  cart: {
    get: () => request("/cart"),
    add: (productId, quantity = 1) =>
      request("/cart", { method: "POST", body: { productId, quantity } }),
    update: (cartItemId, quantity) =>
      request(`/cart/${cartItemId}`, { method: "PUT", body: { cartItemId, quantity } }),
    remove: (cartItemId) => request(`/cart/${cartItemId}`, { method: "DELETE" }),
    clear: () => request("/cart", { method: "DELETE" }),
  },
  orders: {
    list: () => request("/orders"),
    place: (shippingAddress) =>
      request("/orders", { method: "POST", body: { shippingAddress } }),
  },
};
