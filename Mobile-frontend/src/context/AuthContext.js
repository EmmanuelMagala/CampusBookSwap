import { createContext, useContext, useMemo } from "react";
import { useMe } from "../hooks/auth/useMe";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { data: user, isLoading, refetch } = useMe();

  const value = useMemo(() => {
    return {
      user,
      isAuthenticated: !!user,
      isSuspended: user ? !user.is_active : false,
      isLoading,
      refreshUser: refetch, // manual refresh if needed
    };
  }, [user, isLoading, refetch]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
};
