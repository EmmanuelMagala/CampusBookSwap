import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";
import { Toaster } from "react-hot-toast";
import AdminGuard from "./components/AdminGuard";

import Dashboard from "./pages/Dashboard";
import Users from "./pages/users";
import Books from "./pages/admin/Books";
import AddBook from "./pages/admin/AddBook";
import AdminBookDetails from "./pages/admin/BookDetails";
import Groups from "./pages/Groups";
import Login from "./pages/Login";
import SSOCallback from "./pages/SSOCallback";
import Unauthorized from "./pages/Unauthorized";

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/sso-callback" element={<SSOCallback />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route
          path="/admin"
          element={
            <AdminGuard>
              <AdminLayout />
            </AdminGuard>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="books" element={<Books />} />
          <Route path="books/new" element={<AddBook />} />
          <Route path="books/:id" element={<AdminBookDetails />} />
          <Route path="groups" element={<Groups />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
