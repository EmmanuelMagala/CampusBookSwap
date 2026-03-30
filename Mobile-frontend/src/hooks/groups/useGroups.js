import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createGroup,
  fetchGroupMessages,
  fetchGroups,
  fetchMyGroups,
  joinGroup,
  sendGroupMessage,
} from "../../api/groupsApi";

export const getGroupsOverviewKey = () => ["groups", "overview"];
const getGroupMessagesKey = (groupId) => [
  "groups",
  "messages",
  Number(groupId),
];

export const useGroupsOverview = () =>
  useQuery({
    queryKey: getGroupsOverviewKey(),
    queryFn: async () => {
      const [groups, myGroups] = await Promise.all([
        fetchGroups(),
        fetchMyGroups(),
      ]);

      return { groups, myGroups };
    },
    retry: false,
    refetchOnWindowFocus: true,
  });

export const useCreateGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getGroupsOverviewKey() });
    },
  });
};

export const useJoinGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: joinGroup,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: getGroupsOverviewKey() });
    },
  });
};

export const useGroupMessages = (groupId) =>
  useQuery({
    queryKey: getGroupMessagesKey(groupId),
    queryFn: () => fetchGroupMessages(groupId),
    enabled: Boolean(groupId),
    retry: false,
    staleTime: 0,
    refetchInterval: 3000,
    refetchOnWindowFocus: true,
  });

export const useSendGroupMessage = (groupId) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content) => sendGroupMessage(groupId, content),
    onSuccess: (message) => {
      queryClient.setQueryData(getGroupMessagesKey(groupId), (current) => {
        const existingMessages = Array.isArray(current) ? current : [];

        return [...existingMessages, message];
      });
    },
  });
};
