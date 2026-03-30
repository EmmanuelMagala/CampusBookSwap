import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAllUsers,
  updateUserStatus,
  deleteUser,
  fetchUserCount,
  createUserByAdmin,
} from "../api/users.api";

/**
 * Fetch all users
 */
export const useUsers = () => {
  return useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
  });
};

//create a new user

export const useCreateUserByAdmin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUserByAdmin,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["users"],
      });
    },

    onError: (error) => {
      throw error;
    },
  });
};

/**
 * Suspend / Activate user
 */
export const useToggleUserStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserStatus,
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
    },
  });
};

/**
 * Delete user
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
    },
  });
};

export const useAdminUsersCount = () => {
  return useQuery({
    queryKey: ["admin", "user-count"],
    queryFn: fetchUserCount,
    staleTime: 1000 * 60, // 1 minute
    refetchInterval: 1000 * 60,
    refetchOnWindowFocus: false,
  });
};
