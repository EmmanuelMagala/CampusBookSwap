import { useUser } from "@clerk/clerk-react";
import { Navigate } from "react-router-dom";

const resolveRole = (currentUser) => {
  const role = currentUser?.publicMetadata?.role;

  return typeof role === "string" ? role.trim().toLowerCase() : null;
};

export default function AdminGuard({ children }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const isAdmin = resolveRole(user) === "admin";

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-b-2 border-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
