import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchConversations,
  fetchPrivateMessages,
  sendPrivateMessage,
  verifyUserByEmail,
} from "../../api/messagesApi";

const getPrivateMessagesKey = (receiverId) => [
  "messages",
  "private",
  Number(receiverId),
];

export const getConversationsKey = () => ["messages", "conversations"];

export const useConversations = () =>
  useQuery({
    queryKey: getConversationsKey(),
    queryFn: fetchConversations,
    retry: false,
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 15,
    refetchOnWindowFocus: false,
  });

export const usePrivateMessages = (receiverId) =>
  useQuery({
    queryKey: getPrivateMessagesKey(receiverId),
    queryFn: () => fetchPrivateMessages(receiverId),
    enabled: Boolean(receiverId),
    retry: false,
    staleTime: 0,
    refetchInterval: 3000,
    refetchOnWindowFocus: true,
  });

export const useVerifyUserByEmail = () =>
  useMutation({
    mutationFn: verifyUserByEmail,
  });

export const useSendPrivateMessage = (receiverId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content) => sendPrivateMessage({ receiverId, content }),
    onSuccess: (message) => {
      queryClient.setQueryData(getPrivateMessagesKey(receiverId), (current) => {
        const existingMessages = Array.isArray(current) ? current : [];

        return [...existingMessages, message];
      });
      queryClient.invalidateQueries({ queryKey: getConversationsKey() });
    },
  });
};
