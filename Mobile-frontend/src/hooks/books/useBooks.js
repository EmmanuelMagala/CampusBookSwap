// src/hooks/books/useBooks.js
import { useRef, useState } from "react";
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
  fetchCartItems,
  removeFromCart,
  clearCart,
  searchBooksApi,
  searchMyBooks,
} from "../../api/booksApi";

// =========================================================
// 🔑 KEY HELPER: The Single Source of Truth
// =========================================================
// This ensures useBookDetails and the toggle mutation
// both look at the exact same cache entry.
const getBookKey = (bookId) => ["book", Number(bookId)];

const normalizeBookDetails = (data) => {
  if (!data) {
    return data;
  }

  const likeCount = Number(data.likeCount ?? data.likes_count ?? 0);
  const isLiked = Boolean(data.isLiked ?? data.user_liked ?? false);

  return {
    ...data,
    likeCount,
    isLiked,
    likes_count: likeCount,
    user_liked: isLiked,
  };
};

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
    queryFn: async () => normalizeBookDetails(await getBookDetails(bookId)),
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

// --- OPTIMISTIC TOGGLE LIKE ---
export const useToggleBookLike = (bookId) => {
  const qc = useQueryClient();
  const key = getBookKey(bookId);
  const queuedToggleCountRef = useRef(0);
  const snapshotRef = useRef(undefined);
  const latestCallbacksRef = useRef(null);
  const isFlushingRef = useRef(false);
  const [isTogglePending, setIsTogglePending] = useState(false);

  const mutation = useMutation({
    mutationFn: () => toggleBookLike(bookId),
  });

  const applyOptimisticToggle = () => {
    qc.setQueryData(key, (old) => {
      if (!old) return old;

      const currentIsLiked = Boolean(old.isLiked ?? old.user_liked ?? false);
      const currentLikeCount = Number(old.likeCount ?? old.likes_count ?? 0);
      const nextIsLiked = !currentIsLiked;
      const nextLikeCount = nextIsLiked
        ? currentLikeCount + 1
        : Math.max(currentLikeCount - 1, 0);

      return {
        ...old,
        isLiked: nextIsLiked,
        user_liked: nextIsLiked,
        likeCount: nextLikeCount,
        likes_count: nextLikeCount,
      };
    });
  };

  const applyServerResponse = (serverResponse) => {
    qc.setQueryData(key, (old) => {
      if (!old) return old;

      const realIsLiked = Boolean(
        serverResponse.isLiked ?? serverResponse.liked ?? false,
      );
      const realLikeCount = Number(
        serverResponse.likeCount ?? serverResponse.likes_count ?? 0,
      );

      return {
        ...old,
        isLiked: realIsLiked,
        user_liked: realIsLiked,
        likeCount: realLikeCount,
        likes_count: realLikeCount,
      };
    });
  };

  const flushQueuedToggles = async () => {
    if (isFlushingRef.current) {
      return;
    }

    isFlushingRef.current = true;

    try {
      while (queuedToggleCountRef.current > 0) {
        queuedToggleCountRef.current -= 1;
        const serverResponse = await mutation.mutateAsync();

        if (queuedToggleCountRef.current === 0) {
          applyServerResponse(serverResponse);
          latestCallbacksRef.current?.onSuccess?.(serverResponse);
        }
      }

      snapshotRef.current = undefined;
    } catch (error) {
      if (snapshotRef.current !== undefined) {
        qc.setQueryData(key, snapshotRef.current);
      }

      queuedToggleCountRef.current = 0;
      snapshotRef.current = undefined;
      latestCallbacksRef.current?.onError?.(error);
    } finally {
      isFlushingRef.current = false;
      setIsTogglePending(false);
    }
  };

  const mutate = async (_variables, callbacks) => {
    latestCallbacksRef.current = callbacks ?? null;

    await qc.cancelQueries({ queryKey: key });

    if (!isFlushingRef.current && queuedToggleCountRef.current === 0) {
      snapshotRef.current = qc.getQueryData(key);
    }

    queuedToggleCountRef.current += 1;
    setIsTogglePending(true);
    applyOptimisticToggle();

    void flushQueuedToggles();
  };

  return {
    ...mutation,
    mutate,
    isPending: isTogglePending,
  };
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
