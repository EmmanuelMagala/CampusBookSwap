import { useClerk } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

export default function Unauthorized() {
  const { signOut } = useClerk();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="mb-2 text-2xl font-bold text-red-600">Access Denied</h1>
      <p className="mb-6 text-gray-600">You do not have admin privileges.</p>
      <button
        onClick={handleSignOut}
        className="px-4 py-2 text-white bg-orange-500 rounded hover:bg-orange-600"
      >
        Sign Out
      </button>
    </div>
  );
}
