// src/pages/admin/Books.jsx
import { Link } from "react-router-dom";
import { useAdminBooks, useDeleteBook } from "../../hooks/useBooks";

export default function AdminBooks() {
  const { data: books, isLoading } = useAdminBooks();
  const deleteBook = useDeleteBook();

  if (isLoading) return <p>Loading...</p>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Books</h1>
        <Link
          to="/admin/books/new"
          className="px-4 py-2 text-white rounded bg-amber-500"
        >
          Add Book
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {books.map((book) => (
          <div key={book.id} className="flex gap-4 p-4 bg-white rounded shadow">
            <img
              src={book.image_url}
              alt={book.title}
              className="object-cover w-24 h-32 rounded"
            />

            <div className="flex-1">
              <h2 className="font-semibold">{book.title}</h2>
              <p className="text-sm text-gray-500">{book.author}</p>
              <p className="text-sm">${book.price}</p>

              <div className="flex gap-3 mt-3">
                <Link
                  to={`/admin/books/${book.id}`}
                  className="text-sm text-blue-600"
                >
                  View Details
                </Link>

                <button
                  onClick={() => deleteBook.mutate(book.id)}
                  className="text-sm text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
