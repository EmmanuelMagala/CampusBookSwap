// src/hooks/books/useBooks.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchBooks,
  fetchUserBooks,
  uploadBook,
  updateBook,
  deleteBook,
  markBookAsExchanged,
  markBookAsAvailable,
  getBookDetails,
  toggleBookLike,
  fetchBookComments,
  postBookComment,
  addBookToCart,
  likeBook,
  unlikeBook,
  fetchCartItems,
  removeFromCart,
  clearCart,
  searchBooksApi,
  searchMyBooks,
} from "../../api/booksApi";

// =========================================================
// 🔑 KEY HELPER: The Single Source of Truth
// =========================================================
// This ensures useBookDetails, useLikeBook, and useUnlikeBook
// ALL look at the exact same cache entry.
const getBookKey = (bookId) => ["book", Number(bookId)];

// =========================================================
// 📚 READING DATA (Queries)
// =========================================================

// ALL BOOKS
export const useGetAllBooks = () =>
  useQuery({
    queryKey: ["books"],
    queryFn: fetchBooks,
  });

// USER BOOKS
export const useGetUserBooks = () =>
  useQuery({
    queryKey: ["userBooks"],
    queryFn: fetchUserBooks,
  });

// BOOK DETAILS (Updated to use the Helper Key)
export const useBookDetails = (bookId) =>
  useQuery({
    queryKey: getBookKey(bookId), // <--- Uses the shared key
    queryFn: () => getBookDetails(bookId),
    enabled: !!bookId,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

export const useSearchBooks = (searchQuery) => {
  return useQuery({
    queryKey: ["books", "search", searchQuery],
    queryFn: () => searchBooksApi(searchQuery),
    enabled: !!searchQuery && searchQuery.length > 0,
    staleTime: 1000 * 30, // 30 seconds cache
  });
};
//Search specific User Books
export const useSearchMyBooks = (query) => {
  return useQuery({
    queryKey: ["my-books-search", query],
    queryFn: () => searchMyBooks(query),
    enabled: !!query && query.trim().length > 0, // only run when typing
  });
};
// COMMENTS
export const useComments = (bookId) =>
  useQuery({
    queryKey: ["book", bookId, "comments"],
    queryFn: () => fetchBookComments(bookId),
    enabled: !!bookId,
  });

// CART ITEMS
export const useCartItems = () =>
  useQuery({
    queryKey: ["cart"],
    queryFn: fetchCartItems,
  });

// =========================================================
// ⚡ WRITING DATA (Mutations)
// =========================================================

// --- OPTIMISTIC LIKE ---
// export const useLikeBook = (bookId) => {
//   const qc = useQueryClient();
//   const key = getBookKey(bookId); // <--- Uses the shared key

//   return useMutation({
//     mutationFn: () => likeBook(bookId),

//     onMutate: async () => {
//       // 1. Stop background refetches
//       await qc.cancelQueries({ queryKey: key });

//       // 2. Snapshot the previous value
//       const previousData = qc.getQueryData(key);

//       console.log("🟢 [DEBUG] Optimistic LIKE on key:", key);
//       console.log("   Found cached data:", previousData);

//       // 3. Optimistically update
//       if (previousData) {
//         qc.setQueryData(key, (old) => {
//           return {
//             ...old,
//             // We update the specific fields inside the cached object
//             user_liked: true,
//             likes_count: (old.likes_count || 0) + 1,
//           };
//         });
//       }

//       // 4. Return context
//       return { previousData };
//     },

//     onError: (err, _, context) => {
//       console.error("❌ Like failed, rolling back", err);
//       if (context?.previousData) {
//         qc.setQueryData(key, context.previousData);
//       }
//     },

//     onSettled: () => {
//       qc.invalidateQueries({ queryKey: key });
//       qc.invalidateQueries({ queryKey: ["books"] });
//       qc.invalidateQueries({ queryKey: ["userBooks"] });
//     },
//   });
// };

// // --- OPTIMISTIC UNLIKE ---
// export const useUnlikeBook = (bookId) => {
//   const qc = useQueryClient();
//   const key = getBookKey(bookId); // <--- Uses the shared key

//   return useMutation({
//     mutationFn: () => unlikeBook(bookId),

//     onMutate: async () => {
//       await qc.cancelQueries({ queryKey: key });
//       const previousData = qc.getQueryData(key);

//       console.log("⚪ [DEBUG] Optimistic UNLIKE on key:", key);

//       if (previousData) {
//         qc.setQueryData(key, (old) => {
//           return {
//             ...old,
//             user_liked: false,
//             likes_count: Math.max((old.likes_count || 0) - 1, 0),
//           };
//         });
//       }

//       return { previousData };
//     },

//     onError: (err, _, context) => {
//       if (context?.previousData) {
//         qc.setQueryData(key, context.previousData);
//       }
//     },

//     onSettled: () => {
//       qc.invalidateQueries({ queryKey: key });
//       qc.invalidateQueries({ queryKey: ["books"] });
//       qc.invalidateQueries({ queryKey: ["userBooks"] });
//     },
//   });
// };

// --- OPTIMISTIC LIKE ---
export const useLikeBook = (bookId) => {
  const qc = useQueryClient();
  const key = getBookKey(bookId);

  return useMutation({
    mutationFn: () => likeBook(bookId),

    onMutate: async () => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await qc.cancelQueries({ queryKey: key });

      // Snapshot the previous value
      const previousData = qc.getQueryData(key);

      // Optimistically update the cache
      qc.setQueryData(key, (old) => {
        if (!old) return old;
        return {
          ...old,
          user_liked: true,
          likes_count: (old.likes_count || 0) + 1,
        };
      });

      return { previousData };
    },

    onError: (err, _, context) => {
      // If the API fails, roll back to the old state
      if (context?.previousData) {
        qc.setQueryData(key, context.previousData);
      }
    },

    // onSettled runs whether success or error
    onSettled: () => {
      // ONLY invalidate after the server has finished responding
      // This prevents the "flicker" where it jumps back to old data while the request is in flight
      qc.invalidateQueries({ queryKey: key });
    },
  });
};

// --- OPTIMISTIC UNLIKE ---
export const useUnlikeBook = (bookId) => {
  const qc = useQueryClient();
  const key = getBookKey(bookId);

  return useMutation({
    mutationFn: () => unlikeBook(bookId),

    onMutate: async () => {
      await qc.cancelQueries({ queryKey: key });
      const previousData = qc.getQueryData(key);

      qc.setQueryData(key, (old) => {
        if (!old) return old;
        return {
          ...old,
          user_liked: false,
          likes_count: Math.max((old.likes_count || 0) - 1, 0),
        };
      });

      return { previousData };
    },

    onError: (err, _, context) => {
      if (context?.previousData) {
        qc.setQueryData(key, context.previousData);
      }
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });
    },
  });
};

// --- ADD COMMENT (Optimistic) ---
export const useAddComment = (bookId) => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (content) => postBookComment(bookId, content),

    onMutate: async (newContent) => {
      const commentKey = ["book", bookId, "comments"];
      await qc.cancelQueries({ queryKey: commentKey });
      const previousComments = qc.getQueryData(commentKey);

      qc.setQueryData(commentKey, (oldComments = []) => {
        const fakeComment = {
          id: Math.random(),
          content: newContent,
          created_at: new Date().toISOString(),
          username: "You",
        };
        return [...oldComments, fakeComment];
      });

      return { previousComments };
    },

    onError: (err, variables, context) => {
      if (context?.previousComments) {
        qc.setQueryData(["book", bookId, "comments"], context.previousComments);
      }
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["book", bookId, "comments"] });
    },
  });
};

// --- OTHER MUTATIONS ---

export const useUploadBook = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: uploadBook,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["userBooks"] });
    },
  });
};

export const useUpdateBook = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }) => updateBook(id, formData),
    onSuccess: (data, variables) => {
      const bookId = variables.id;
      // Invalidate both the detail view and the lists
      qc.invalidateQueries({ queryKey: getBookKey(bookId) });
      qc.invalidateQueries({ queryKey: ["userBooks"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
};

export const useDeleteBook = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteBook(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["userBooks"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
  });
};

export const useMarkBookAsExchanged = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => markBookAsExchanged(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["userBooks"] });
    },
  });
};

export const useMarkBookAsAvailable = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => markBookAsAvailable(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["books"] });
      qc.invalidateQueries({ queryKey: ["userBooks"] });
    },
  });
};

export const useAddToCart = (bookId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => addBookToCart(bookId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
    },
  });
};

export const useRemoveFromCart = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bookId) => removeFromCart(bookId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
    },
  });
};

export const useClearCart = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: clearCart,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
    },
  });
};

// (I removed useToggleLike as you are using useLikeBook/useUnlikeBook now)
