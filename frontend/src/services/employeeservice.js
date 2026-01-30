import axios from "axios";

const API_URL = "http://localhost:5000/api/employee";

// Get user ID from localStorage
const getUserId = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  return user?.id || user?._id; // Adjust based on your user object structure
};

// Get all stocks for the employee's department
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

// Update stock quantity only
export const updateStockQuantity = async (stockId, quantity, remarks) => {
  const userId = getUserId();
  if (!userId) {
    throw new Error("User ID not found. Please log in again.");
  }
  return axios.put(
    `${API_URL}/stocks/${stockId}/quantity`,
    { quantity, remarks, userId }
  );
};