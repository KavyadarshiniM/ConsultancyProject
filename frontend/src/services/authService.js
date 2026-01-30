import axios from "axios";

const API_URL = "http://localhost:5000/api/auth";

export const loginUser = async (data) => {
  return axios.post(`${API_URL}/login`, data);
};
