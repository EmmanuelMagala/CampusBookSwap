// src/api/user.api.js
import api from "./axios";

/**
 * Get all users (admin)
 */
export const getAllUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

//createUserBy Admin
export const createUserByAdmin = async (data) => {
  const res = await api.post("/admin/users/create-user", data);
  return res.data;
};

/**
 * Suspend OR activate user
 */
export const updateUserStatus = async ({ userId, is_active }) => {
  const res = await api.patch(`/admin/users/${userId}/status`, {
    is_active,
  });
  return res.data;
};

/**
 * Delete user
 */
export const deleteUser = async (userId) => {
  const res = await api.delete(`/admin/users/${userId}`);
  return res.data;
};

export const fetchUserCount = async () => {
  const res = await api.get("/admin/stats/users-count");
  return res.data; // { total_users: number }
};
