import axiosInstance from "../utils/axiosInstance";
import { normalizeServerTimestamp } from "../utils/dateTime";

const normalizeMessage = (message) => ({
  ...message,
  created_at: normalizeServerTimestamp(message?.created_at),
});

export const fetchGroups = async () => {
  const response = await axiosInstance.get("/api/groups");

  return response.data;
};

export const fetchMyGroups = async () => {
  const response = await axiosInstance.get("/api/groups/my");

  return response.data;
};

export const createGroup = async ({ name, description }) => {
  const response = await axiosInstance.post("/api/groups/create", {
    name,
    description,
  });

  return response.data.group ?? response.data;
};

export const joinGroup = async (groupId) => {
  const response = await axiosInstance.post(`/api/groups/join/${groupId}`, {});

  return response.data;
};

export const fetchGroupMessages = async (groupId) => {
  const response = await axiosInstance.get(`/api/groups/${groupId}/messages`);

  return response.data.map(normalizeMessage);
};

export const sendGroupMessage = async (groupId, content) => {
  const response = await axiosInstance.post(`/api/groups/${groupId}/messages`, {
    content,
  });

  return normalizeMessage(response.data?.data ?? response.data);
};
