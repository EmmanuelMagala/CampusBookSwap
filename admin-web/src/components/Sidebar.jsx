import { NavLink } from "react-router-dom";

const linkClass =
  "block px-6 py-3 text-gray-300 hover:bg-slate-800 hover:text-white";

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-64 text-white bg-slate-900">
      <div className="p-6 text-2xl font-bold border-b border-slate-700">
        Adminstrator Page
      </div>

      <nav className="flex-1 mt-4">
        <NavLink to="/admin" className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/admin/users" className={linkClass}>
          Users
        </NavLink>

        <NavLink to="/admin/books" className={linkClass}>
          Books
        </NavLink>

        <NavLink to="/admin/groups" className={linkClass}>
          Groups
        </NavLink>
      </nav>
    </aside>
  );
}
