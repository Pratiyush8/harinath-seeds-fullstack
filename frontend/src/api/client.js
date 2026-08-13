// In dev, default to the local backend. In a production build with no
// VITE_API_BASE set, default to a same-origin relative path instead — this is
// what makes the "single platform" deploy work: when the backend serves the
// built frontend itself, the app just calls /api/... on its own origin, no
// separate backend URL or CORS setup needed.
const API_BASE = import.meta.env.VITE_API_BASE || (import.meta.env.PROD ? "/api" : "http://localhost:4000/api");
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

// Turns a relative /uploads/... path from the API into a fully-qualified URL.
export function imageSrc(path) {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return `${API_ORIGIN}${path}`;
}

async function request(path, { method = "GET", body, token } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const headers = isFormData ? {} : { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined
    });
  } catch (err) {
    throw new Error("Could not reach the server. Is the backend running?");
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try { data = JSON.parse(text); } catch { data = null; }
  }

  if (!res.ok) {
    throw new Error((data && data.error) || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Public
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return request(`/products${qs.toString() ? "?" + qs.toString() : ""}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  getCategories: () => request("/categories"),
  createOrder: (payload, token) => request("/orders", { method: "POST", body: payload, token }),
  trackOrder: (id, phone) => request(`/orders/${id}?phone=${encodeURIComponent(phone)}`),
  adminLogin: (email, password, role) => request("/auth/admin-login", { method: "POST", body: { email, password, role } }),

  // Customer
  register: (payload) => request("/auth/register", { method: "POST", body: payload }),
  customerLogin: (email, password) => request("/auth/customer-login", { method: "POST", body: { email, password } }),
  getMe: (token) => request("/auth/me", { token }),
  getMyOrders: (token) => request("/orders/mine", { token }),

  // Admin (token required)
  createProduct: (payload, token) => request("/products", { method: "POST", body: payload, token }),
  updateProduct: (id, payload, token) => request(`/products/${id}`, { method: "PUT", body: payload, token }),
  deleteProduct: (id, token) => request(`/products/${id}`, { method: "DELETE", token }),
  createCategory: (payload, token) => request("/categories", { method: "POST", body: payload, token }),
  renameCategory: (name, newName, token) => request(`/categories/${encodeURIComponent(name)}`, { method: "PUT", body: { newName }, token }),
  deleteCategory: (name, token) => request(`/categories/${encodeURIComponent(name)}`, { method: "DELETE", token }),
  getOrders: (params = {}, token) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return request(`/orders${qs.toString() ? "?" + qs.toString() : ""}`, { token });
  },
  updateOrderStatus: (id, status, token) => request(`/orders/${id}/status`, { method: "PATCH", body: { status }, token }),
  getStats: (token) => request("/stats", { token }),
  getSalesReport: (token) => request("/stats/sales", { token }),
  getCustomers: (params = {}, token) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    return request(`/customers${qs.toString() ? "?" + qs.toString() : ""}`, { token });
  },
  getOffers: (token) => request("/offers", { token }),
  createOffer: (payload, token) => request("/offers", { method: "POST", body: payload, token }),
  updateOffer: (id, payload, token) => request(`/offers/${id}`, { method: "PATCH", body: payload, token }),
  deleteOffer: (id, token) => request(`/offers/${id}`, { method: "DELETE", token }),

  // Admin — accounts (Super Admin only)
  getAdminAccounts: (token) => request("/admin/accounts", { token }),
  createAdminAccount: (payload, token) => request("/admin/accounts", { method: "POST", body: payload, token }),
  setAdminAccountStatus: (id, active, token) => request(`/admin/accounts/${id}/status`, { method: "PATCH", body: { active }, token }),

  // Admin — activity history (scoped server-side by role)
  getActivityLog: (token) => request("/admin/activity", { token }),

  // Admin — recycle bin (scoped server-side by role)
  getRecycleBin: (token) => request("/admin/recycle-bin", { token }),
  restoreFromBin: (type, id, token) => request(`/admin/recycle-bin/${type}/${encodeURIComponent(id)}/restore`, { method: "POST", token }),
  purgeFromBin: (type, id, token) => request(`/admin/recycle-bin/${type}/${encodeURIComponent(id)}`, { method: "DELETE", token })
};

export const INDIA_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];
export const REMOTE_STATES = ["Andaman and Nicobar Islands","Lakshadweep","Ladakh"];
export const ORDER_STAGES = ["Pending","Confirmed","Packed","Shipped","Delivered"];
export const CAT_ICON = { "Vegetable Seeds":"🥕","Flower Seeds":"🌸","Fruit Seeds":"🍉","Herb & Spice Seeds":"🌿","Grain & Pulses":"🌾","Organic Specials":"🌱" };

export function catIcon(cat, categories) {
  const found = categories && categories.find(c => c.name === cat);
  return (found && found.icon) || CAT_ICON[cat] || "🌱";
}
export function rupee(n) { return "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 }); }
export function lowStock(p) { return p.stock > 0 && p.stock <= 5; }
export function outOfStock(p) { return p.stock <= 0; }
export function calcShipping(subtotal, state) {
  if (subtotal <= 0) return 0;
  let ship = subtotal >= 499 ? 0 : 49;
  if (REMOTE_STATES.includes(state)) ship += 100;
  return ship;
}
export function calcCOD(subtotal, method) {
  if (method !== "cod") return 0;
  return subtotal >= 999 ? 0 : 25;
}
