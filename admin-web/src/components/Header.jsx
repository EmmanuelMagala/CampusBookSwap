import { useClerk } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

export default function Header({ title }) {
  const navigate = useNavigate();
  const { signOut } = useClerk();

  const logout = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  return (
    <header className="flex items-center justify-between mb-6">
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>

      <button
        onClick={logout}
        className="px-4 py-2 text-white bg-red-500 rounded hover:bg-red-600"
      >
        Logout
      </button>
    </header>
  );
}
