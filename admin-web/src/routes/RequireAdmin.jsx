import { Navigate, Outlet } from "react-router-dom";

import { isAdminAuthenticated } from "../utlis/auth";

export default function RequireAdmin() {
  if (!isAdminAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
