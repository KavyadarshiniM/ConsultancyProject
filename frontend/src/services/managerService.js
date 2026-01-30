import axios from "axios";

const API_URL = "http://localhost:5000/api/manager";

// Get user ID from localStorage
const getUserId = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.id || user?._id;
};

// ==================== STOCK SERVICES ====================

// Get all stocks for manager's department
export const getDepartmentStocks = async () => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.get(`${API_URL}/stocks?userId=${userId}`);
};

// Get single stock item by ID
export const getStockById = async (stockId) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.get(`${API_URL}/stocks/${stockId}?userId=${userId}`);
};

// Add new stock item
export const addStock = async (stockData) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.post(`${API_URL}/stocks`, { ...stockData, userId });
};

// Update stock item
export const updateStock = async (stockId, stockData) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.put(`${API_URL}/stocks/${stockId}`, { ...stockData, userId });
};

// Delete stock item
export const deleteStock = async (stockId) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.delete(`${API_URL}/stocks/${stockId}?userId=${userId}`);
};

// ==================== EMPLOYEE SERVICES ====================

// Get all employees in manager's department
export const getDepartmentEmployees = async () => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.get(`${API_URL}/employees?userId=${userId}`);
};

// Get single employee by ID
export const getEmployeeById = async (employeeId) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.get(`${API_URL}/employees/${employeeId}?userId=${userId}`);
};

// Add new employee
export const addEmployee = async (employeeData) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.post(`${API_URL}/employees`, { ...employeeData, userId });
};

// Update employee
export const updateEmployee = async (employeeId, employeeData) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.put(`${API_URL}/employees/${employeeId}`, { ...employeeData, userId });
};

// Delete employee
export const deleteEmployee = async (employeeId) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.delete(`${API_URL}/employees/${employeeId}?userId=${userId}`);
};