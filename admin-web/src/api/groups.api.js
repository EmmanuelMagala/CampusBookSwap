import api from "./axios";

/**
 * GET all groups (admin)
 */
export const getAdminGroups = async () => {
  const res = await api.get("/admin-groups/groups");
  return res.data;
};

/**
 * GET members of a specific group (admin)
 */
export const getAdminGroupMembers = async (groupId) => {
  const res = await api.get(`/admin-groups/groups/${groupId}/members`);
  return res.data;
};

/**
 * GET messages of a specific group (admin)
 */
export const getAdminGroupMessages = async (groupId) => {
  const res = await api.get(`/admin-groups/groups/${groupId}/messages`);
  return res.data;
};

/**
 * 📊 GET total groups count (admin)
 */
export const getAdminGroupsCount = async () => {
  const res = await api.get("/admin-groups/stats/groups-count");
  return res.data;
};
