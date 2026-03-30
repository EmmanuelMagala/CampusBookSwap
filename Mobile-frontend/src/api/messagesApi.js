import axiosInstance from "../utils/axiosInstance";
import { normalizeServerTimestamp } from "../utils/dateTime";

const normalizeMessage = (message) => ({
  ...message,
  created_at: normalizeServerTimestamp(message?.created_at),
});

const normalizeConversation = (conversation) => ({
  ...conversation,
  last_message_time: normalizeServerTimestamp(conversation?.last_message_time),
});

export const verifyUserByEmail = async (email) => {
  const response = await axiosInstance.get(
    `/api/messages/verify-user/${encodeURIComponent(email)}`,
  );

  return response.data.user;
};

export const fetchConversations = async () => {
  const response = await axiosInstance.get("/api/messages/conversations");

  return response.data.map(normalizeConversation);
};

export const fetchPrivateMessages = async (receiverId) => {
  const response = await axiosInstance.get(
    `/api/messages/private/${receiverId}`,
  );

  return response.data.map(normalizeMessage);
};

export const sendPrivateMessage = async ({ receiverId, content }) => {
  const response = await axiosInstance.post("/api/messages/private", {
    receiver_id: receiverId,
    content,
  });

  return normalizeMessage(response.data?.data ?? response.data);
};
