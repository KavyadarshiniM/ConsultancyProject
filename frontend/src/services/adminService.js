import axios from "axios";

const API_URL = "http://localhost:5000/api/admin";

// Get auth token from localStorage
const getAuthToken = () => {
  const user = localStorage.getItem("user");
  if (user) {
    const userData = JSON.parse(user);
    return userData.token;
  }
  return null;
};

// Axios instance with auth header
const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==================== DASHBOARD ====================

export const getDashboardStats = () => {
  return api.get("/dashboard/stats");
};

// ==================== DEPARTMENT MANAGEMENT ====================

export const getAllDepartments = () => {
  return api.get("/departments");
};

export const createDepartment = (departmentData) => {
  return api.post("/departments", departmentData);
};

export const updateDepartment = (departmentId, departmentData) => {
  return api.put(`/departments/${departmentId}`, departmentData);
};

export const deleteDepartment = (departmentId) => {
  return api.delete(`/departments/${departmentId}`);
};

// ==================== USER MANAGEMENT ====================

export const getAllUsers = (params = {}) => {
  return api.get("/users", { params });
};

export const createUser = (userData) => {
  return api.post("/users", userData);
};

export const updateUser = (userId, userData) => {
  return api.put(`/users/${userId}`, userData);
};

export const deleteUser = (userId) => {
  return api.delete(`/users/${userId}`);
};

// ==================== STOCK MANAGEMENT ====================

export const getAllStocks = (params = {}) => {
  return api.get("/stocks", { params });
};

export const createStock = (stockData) => {
  return api.post("/stocks", stockData);
};

export const updateStock = (stockId, stockData) => {
  return api.put(`/stocks/${stockId}`, stockData);
};

export const deleteStock = (stockId) => {
  return api.delete(`/stocks/${stockId}`);
};

// ==================== REPORTS & ANALYTICS ====================

export const getDepartmentReport = () => {
  return api.get("/reports/departments");
};

export const getStockSummaryReport = () => {
  return api.get("/reports/stock-summary");
};

export const getLowStockAlerts = (threshold = 10) => {
  return api.get("/reports/low-stock", { params: { threshold } });
};

export default {
  getDashboardStats,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllStocks,
  createStock,
  updateStock,
  deleteStock,
  getDepartmentReport,
  getStockSummaryReport,
  getLowStockAlerts,
};