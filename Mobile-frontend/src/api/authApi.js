// src/api/authApi.js
import axiosInstance from "../utils/axiosInstance";

export const loginUser = async (data) => {
  const res = await axiosInstance.post("/api/auth/login", data);
  return res.data; // { token, user }
};

export const signupUser = async (data) => {
  const res = await axiosInstance.post("/api/auth/signup", data);
  return res.data;
};

export const getMe = async () => {
  const res = await axiosInstance.get("/api/auth/me");
  return res.data;
};
