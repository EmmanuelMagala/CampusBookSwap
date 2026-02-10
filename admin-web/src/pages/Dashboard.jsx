import StatCard from "../components/StatCard";
import { useAdminUsersCount } from "../hooks/useUsers";
import { useAdminBooksCount } from "../hooks/useBooks";
import { useAdminGroupsCount } from "../hooks/useGroups";
export default function Dashboard() {
  const { data: usersCount } = useAdminUsersCount();
  const { data: booksCount } = useAdminBooksCount();
  const { data: groupsCount } = useAdminGroupsCount();

  return (
    <div className="grid grid-cols-4 gap-6">
      <StatCard title="Users" value={usersCount?.total_users ?? "..."} />
      <StatCard title="Books" value={booksCount?.total_books ?? "..."} />
      <StatCard title="Groups" value={groupsCount?.totalGroups ?? "..."} />
    </div>
  );
}
