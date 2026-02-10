import { useState } from "react";
import { useAdminAddBook } from "../../hooks/useBooks";

export default function AddBook() {
  const addBook = useAdminAddBook();

  const [form, setForm] = useState({
    title: "",
    author: "",
    price: "",
    category: "",
    condition: "",
    description: "",
  });

  const [image, setImage] = useState(null);

  const submit = (e) => {
    e.preventDefault();

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (image) fd.append("image", image);

    addBook.mutate(fd, {
      onSuccess: () => {
        // ✅ reset form after success
        setForm({
          title: "",
          author: "",
          price: "",
          category: "",
          condition: "",
          description: "",
        });
        setImage(null);
      },
    });
  };

  return (
    <div className="flex justify-center mt-10">
      <div className="w-full max-w-xl p-6 bg-white rounded-lg shadow">
        <h1 className="mb-6 text-2xl font-bold text-center">➕ Add New Book</h1>

        <form onSubmit={submit} className="space-y-4">
          {["title", "author", "price", "category", "condition"].map((f) => (
            <input
              key={f}
              required={["title", "author", "price"].includes(f)}
              placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
              className="w-full p-3 border rounded focus:outline-none focus:ring focus:ring-amber-300"
              value={form[f]}
              onChange={(e) => setForm({ ...form, [f]: e.target.value })}
            />
          ))}

          <textarea
            placeholder="Description"
            className="w-full p-3 border rounded resize-none focus:outline-none focus:ring focus:ring-amber-300"
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <input
            type="file"
            accept="image/*"
            className="w-full"
            onChange={(e) => setImage(e.target.files[0])}
          />

          <button
            disabled={addBook.isLoading}
            className="w-full py-3 text-white rounded bg-amber-500 hover:bg-amber-600 disabled:opacity-60"
          >
            {addBook.isLoading ? "Uploading..." : "Add Book"}
          </button>
        </form>
      </div>
    </div>
  );
}
