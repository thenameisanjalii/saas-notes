import axios from "axios";
import Cookies from "js-cookie";

const API_BASE_URL = "/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add JWT token to all requests
api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle authentication errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only auto-redirect if we're not on the login page
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/login")
      ) {
        Cookies.remove("token");
        Cookies.remove("user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  signup: (email, password, tenantName) =>
    api.post("/auth/signup", { email, password, tenantName }),
  logout: () => {
    Cookies.remove("token");
    Cookies.remove("user");
  },
};

// Notes API
export const notesAPI = {
  // Get notes for tenant
  getNotes: (tenantSlug) => api.get(`/tenants/${tenantSlug}/notes`),

  // Create note for tenant
  createNote: (tenantSlug, noteData) =>
    api.post(`/tenants/${tenantSlug}/notes`, noteData),

  // Legacy routes (fallback)
  getNotesLegacy: () => api.get("/notes"),
  getNoteById: (id) => api.get(`/notes/${id}`),
  updateNote: (id, noteData) => api.put(`/notes/${id}`, noteData),
  deleteNote: (id) => api.delete(`/notes/${id}`),
};

// Tenant API
export const tenantAPI = {
  getTenantInfo: (slug) => api.get(`/tenants/${slug}`),
  upgradePlan: (slug) => api.post(`/tenants/${slug}/upgrade`),
};

// Utility functions
export const auth = {
  setUser: (userData) => {
    Cookies.set("user", JSON.stringify(userData), { expires: 7 });
  },

  getUser: () => {
    const userData = Cookies.get("user");
    return userData ? JSON.parse(userData) : null;
  },

  setToken: (token) => {
    Cookies.set("token", token, { expires: 7 });
  },

  getToken: () => {
    return Cookies.get("token");
  },

  isAuthenticated: () => {
    return !!Cookies.get("token");
  },

  logout: () => {
    try {
      Cookies.remove("token");
      Cookies.remove("user");
    } catch (error) {
      console.error("Error removing cookies:", error);
      // Try alternative method to clear cookies
      if (typeof document !== "undefined") {
        document.cookie =
          "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
          "user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      }
    }
  },
};

export default api;
