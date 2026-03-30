import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminBooks,
  getAdminBookById,
  adminAddBook,
  toggleBookStatus,
  deleteBook,
  getAdminBooksCount,
} from "../api/books.api";
import toast from "react-hot-toast";

/**
 * Fetch all books (admin)
 */
export const useAdminBooks = () => {
  return useQuery({
    queryKey: ["admin-books"],
    queryFn: getAdminBooks,
  });
};

/**
 * Fetch single book (admin)
 */
export const useAdminBook = (bookId) => {
  return useQuery({
    queryKey: ["admin-book", bookId],
    queryFn: () => getAdminBookById(bookId),
    enabled: !!bookId,
  });
};

/**
 * Admin add book
 */
export const useAdminAddBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: adminAddBook,

    onSuccess: () => {
      toast.success("📚 Book added successfully");
      queryClient.invalidateQueries(["admin-books"]);
    },

    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to add book");
    },
  });
};
/**
 * Suspend / activate book
 */
export const useToggleBookStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: toggleBookStatus,
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-books"]);
    },
  });
};

/**
 * Delete book
 */
export const useDeleteBook = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-books"]);
    },
  });
};

/**
 * Get total number of books (admin)
 */
export const useAdminBooksCount = () => {
  return useQuery({
    queryKey: ["admin-books-count"],
    queryFn: getAdminBooksCount,
    staleTime: 1000 * 60,
    refetchInterval: 1000 * 60,
    refetchOnWindowFocus: false,
  });
};
