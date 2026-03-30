import { useQuery } from "@tanstack/react-query";
import {
  getAdminGroups,
  getAdminGroupMembers,
  getAdminGroupMessages,
  getAdminGroupsCount,
} from "../api/groups.api";

/**
 * 📌 Get all groups (admin)
 */
export const useAdminGroups = () => {
  return useQuery({
    queryKey: ["admin-groups"],
    queryFn: getAdminGroups,
  });
};

/**
 * 📌 Get members of a specific group (admin)
 */
export const useAdminGroupMembers = (groupId) => {
  return useQuery({
    queryKey: ["admin-group-members", groupId],
    queryFn: () => getAdminGroupMembers(groupId),
    enabled: !!groupId,
  });
};

/**
 * 📌 Get messages of a specific group (admin)
 */
export const useAdminGroupMessages = (groupId) => {
  return useQuery({
    queryKey: ["admin-group-messages", groupId],
    queryFn: () => getAdminGroupMessages(groupId),
    enabled: !!groupId,
  });
};

/**
 * 📌 Get total groups count (admin dashboard)
 */
export const useAdminGroupsCount = () => {
  return useQuery({
    queryKey: ["admin-groups-count"],
    queryFn: getAdminGroupsCount,
    staleTime: 1000 * 60,
    refetchInterval: 1000 * 60,
    refetchOnWindowFocus: false,
  });
};
