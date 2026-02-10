import { useParams } from "react-router-dom";
import { useAdminBook } from "../../hooks/useBooks";

export default function AdminBookDetails() {
  const { id } = useParams();
  const { data, isLoading } = useAdminBook(id);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-500">Loading book details...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-red-500">Book not found</p>
      </div>
    );
  }

  return (
    <div className="flex justify-center px-4 py-10">
      <div className="w-full max-w-4xl overflow-hidden bg-white rounded-lg shadow-lg">
        <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2">
          {/* Image */}
          <div className="flex justify-center">
            <img
              src={data.image_url}
              alt={data.title}
              className="object-cover rounded-lg h-96 w-72"
            />
          </div>

          {/* Details */}
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-gray-800">{data.title}</h1>

            <p className="text-gray-500">
              by <span className="font-medium">{data.author}</span>
            </p>

            <p className="text-2xl font-semibold text-green-600">
              ${Number(data.price).toFixed(2)}
            </p>

            <div>
              <h3 className="mb-1 text-sm font-semibold text-gray-600">
                Description
              </h3>
              <p className="leading-relaxed text-gray-700">
                {data.description || "No description provided"}
              </p>
            </div>

            {/* Owner Card */}
            <div className="p-4 mt-4 border rounded bg-gray-50">
              <h3 className="mb-2 font-semibold text-gray-700">
                Owner Information
              </h3>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Username:</span>{" "}
                {data.owner_username}
              </p>
              <p className="text-sm text-gray-800">
                <span className="font-medium">Email:</span> {data.owner_email}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
