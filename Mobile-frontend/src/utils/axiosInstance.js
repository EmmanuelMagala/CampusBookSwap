import axios from "axios";
import API_BASE_URL from "../../constants/API";
import { getToken } from "./secureStore";
import { authStore } from "../context/authStore"; // 👈 NEW

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

// inject token on each request if exists
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const token = await getToken();
      if (token) {
        config.headers = {
          ...(config.headers || {}),
          Authorization: `Bearer ${token}`,
        };
      }
    } catch (err) {
      console.warn("Failed reading auth token:", err);
    }
    return config;
  },
  (err) => Promise.reject(err),
);

// 🔥 RESPONSE INTERCEPTOR (THIS IS THE KEY)
axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const code = err?.response?.data?.code;

    if (status === 403 && code === "ACCOUNT_SUSPENDED") {
      authStore.setState({ isSuspended: true });
    }

    console.log("API ERROR:", err?.response?.data || err.message);
    return Promise.reject(err);
  },
);

export default axiosInstance;
