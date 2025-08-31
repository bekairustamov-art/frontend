import axios from "axios";
import { getToken, logout } from "./auth";

const baseURL = process.env.REACT_APP_API_URL || "http://localhost:4000";

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      logout();
      // optional: redirect to login
      if (typeof window !== "undefined") {
        const current = window.location.pathname;
        if (!current.includes("/admin/login")) {
          window.location.href = "/admin/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// Convenience helpers
export const fetchCategories = () => api.get("/api/categories");

export const fetchSubCategories = (params = {}) => api.get("/api/sub-categories", { params });
export const createSubCategory = (payload) => api.post("/api/sub-categories", payload);
export const updateSubCategory = (id, payload) => api.put(`/api/sub-categories/${id}`, payload);
export const deleteSubCategory = (id) => api.delete(`/api/sub-categories/${id}`);

// Banner helpers
export const fetchBanners = () => api.get("/api/banners");
export const suggestBannerPriority = () => api.get("/api/banners/suggest-priority");
export const createBanner = (formData) => api.post("/api/banners", formData);
export const updateBanner = (id, formData) => api.put(`/api/banners/${id}`, formData);
export const deleteBanner = (id) => api.delete(`/api/banners/${id}`);

// Info helpers
export const fetchInfo = () => api.get("/api/info");

// Admin helpers
export const updateAdminCredentials = (payload) => api.put("/api/auth/admin-update", payload);
export const upsertInfo = (payload) => api.put("/api/info/data", payload);
export const addInfoPhone = (payload) => api.post("/api/info/phones", payload);
export const removeInfoPhone = (index) => api.delete(`/api/info/phones/${index}`);
export const updateInfoPhone = (index, payload) => api.put(`/api/info/phones/${index}`, payload);
export const addInfoMap = (payload) => api.post("/api/info/maps", payload);
export const updateInfoMap = (index, payload) => api.put(`/api/info/maps/${index}`, payload);
export const removeInfoMap = (index) => api.delete(`/api/info/maps/${index}`);

// Product helpers
export const fetchProducts = (params = {}) => api.get("/api/products", { params });
export const createProduct = (formData) => api.post("/api/products", formData);
export const updateProduct = (id, formData) => api.put(`/api/products/${id}`, formData);
export const deleteProduct = (id) => api.delete(`/api/products/${id}`);
export const getProduct = (id) => api.get(`/api/products/${id}`);
