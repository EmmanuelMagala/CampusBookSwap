import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";
import { Toaster } from "react-hot-toast";

import Dashboard from "./pages/Dashboard";
import Users from "./pages/users";
import Books from "./pages/admin/Books";
import AddBook from "./pages/admin/AddBook";
import AdminBookDetails from "./pages/admin/BookDetails";
import Groups from "./pages/Groups";
import Login from "./pages/Login";

const isAdminLoggedIn = () => {
  return !!localStorage.getItem("adminToken");
};

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* PUBLIC */}
        <Route path="/login" element={<Login />} />

        {/* PROTECTED ADMIN */}
        <Route
          path="/admin"
          element={
            isAdminLoggedIn() ? (
              <AdminLayout />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route index element={<Dashboard />} />

          <Route path="users" element={<Users />} />

          <Route path="books" element={<Books />} />
          <Route path="books/new" element={<AddBook />} />
          <Route path="books/:id" element={<AdminBookDetails />} />

          <Route path="groups" element={<Groups />} />
        </Route>

        {/* CATCH-ALL */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}
