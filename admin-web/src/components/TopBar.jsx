import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const [open, setOpen] = useState(false);

  // Get admin info from localStorage
  const admin = JSON.parse(localStorage.getItem("adminUser"));

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUser");
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex items-center justify-between h-16 px-6 bg-white border-b">
      <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>

      {/* PROFILE */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-3 px-3 py-2 rounded hover:bg-gray-100"
        >
          <span className="text-sm font-medium text-gray-700">
            {admin?.username || "Admin"}
          </span>

          <img
            src={admin?.avatar_url || "https://i.pravatar.cc/40"}
            alt="Admin avatar"
            className="w-8 h-8 rounded-full"
          />
        </button>

        {/* DROPDOWN */}
        {open && (
          <div className="absolute right-0 z-50 w-64 mt-2 bg-white border rounded-lg shadow-lg">
            <div className="p-4 border-b">
              <div className="flex items-center gap-3">
                <img
                  src={admin?.avatar_url || "https://i.pravatar.cc/40"}
                  className="w-10 h-10 rounded-full"
                />

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {admin?.username || "admin12"}
                  </p>
                  <p className="text-xs text-gray-500">{admin?.email}</p>
                </div>
              </div>
            </div>

            <div className="p-2">
              <button
                onClick={logout}
                className="w-full px-4 py-2 text-sm text-left text-red-600 rounded hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
