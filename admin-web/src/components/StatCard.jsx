export default function StatCard({ title, value }) {
  return (
    <div className="p-6 transition bg-white rounded-lg shadow hover:shadow-md">
      <p className="text-sm tracking-wide text-gray-500 uppercase">{title}</p>

      <h2 className="mt-2 text-3xl font-bold text-gray-900">{value}</h2>
    </div>
  );
}
