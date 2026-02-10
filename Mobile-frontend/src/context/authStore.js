import { create } from "zustand";

export const authStore = create(() => ({
  isSuspended: false,
}));
