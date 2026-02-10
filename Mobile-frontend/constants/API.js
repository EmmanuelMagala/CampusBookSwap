const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

console.log("API BASE URL FROM ENV:", API_BASE_URL);

export default API_BASE_URL;

// Message endpoints
export const MESSAGES_API = {
  verifyUser: (email) => `${API_BASE_URL}/api/messages/verify-user/${email}`,
  conversations: `${API_BASE_URL}/api/messages/conversations`,
  privateMessages: (receiverId) =>
    `${API_BASE_URL}/api/messages/private/${receiverId}`,
  sendPrivateMessage: `${API_BASE_URL}/api/messages/private`,
};

// Group endpoints
export const GROUPS_API = {
  list: `${API_BASE_URL}/api/groups`,
  create: `${API_BASE_URL}/api/groups/create`,
  join: (groupId) => `${API_BASE_URL}/api/groups/join/${groupId}`,
  myGroups: `${API_BASE_URL}/api/groups/my`,
  groupMessages: (groupId) => `${API_BASE_URL}/api/groups/${groupId}/messages`,
  sendGroupMessage: (groupId) =>
    `${API_BASE_URL}/api/groups/${groupId}/messages`,
};
