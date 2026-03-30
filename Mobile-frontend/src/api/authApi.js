// src/api/authApi.js
import axiosInstance from "../utils/axiosInstance";

export const getMe = async () => {
  const res = await axiosInstance.get("/api/auth/me");
  return res.data;
};
