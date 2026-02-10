import { useState } from "react";
import toast from "react-hot-toast";

import {
  useUsers,
  useToggleUserStatus,
  useDeleteUser,
  useCreateUserByAdmin,
} from "../hooks/useUsers";

export default function Users() {
  const { data: users, isLoading } = useUsers();
  const toggleStatus = useToggleUserStatus();
  const deleteUser = useDeleteUser();
  const createUser = useCreateUserByAdmin();

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "user",
  });

  if (isLoading) return <p>Loading...</p>;

  const handleSubmit = (e) => {
    e.preventDefault();

    createUser.mutate(form, {
      onSuccess: () => {
        toast.success("User added successfully");
        setShowModal(false);
        setForm({
          username: "",
          email: "",
          password: "",
          role: "user",
        });
      },
      onError: (err) => {
        toast.error(err.response?.data?.message || "Failed to create user");
      },
    });
  };

  return (
    <div className="space-y-4">
      {/* 🔹 HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Users</h1>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 text-white bg-blue-600 rounded"
        >
          + Add User
        </button>
      </div>

      {/* 🔹 USERS LIST */}
      {users.map((user) => (
        <div
          key={user.id}
          className="flex items-center justify-between p-4 bg-white rounded shadow"
        >
          <div>
            <p className="font-semibold">{user.username}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
            <p className="text-xs">
              Status:{" "}
              <span
                className={user.is_active ? "text-green-600" : "text-red-600"}
              >
                {user.is_active ? "Active" : "Suspended"}
              </span>
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() =>
                toggleStatus.mutate({
                  userId: user.id,
                  is_active: !user.is_active,
                })
              }
              className="px-3 py-1 text-white bg-yellow-500 rounded"
            >
              {user.is_active ? "Suspend" : "Activate"}
            </button>

            <button
              onClick={() => deleteUser.mutate(user.id)}
              className="px-3 py-1 text-white bg-red-600 rounded"
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {/* 🔹 ADD USER MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md p-6 bg-white rounded-lg">
            <h2 className="mb-4 text-lg font-semibold">Add New User</h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Username"
                className="w-full px-3 py-2 border rounded"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />

              <input
                type="email"
                placeholder="Email"
                className="w-full px-3 py-2 border rounded"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />

              <input
                type="password"
                placeholder="Temporary Password"
                className="w-full px-3 py-2 border rounded"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />

              <select
                className="w-full px-3 py-2 border rounded"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-blue-600 rounded"
                  disabled={createUser.isLoading}
                >
                  {createUser.isLoading ? "Adding..." : "Add User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
