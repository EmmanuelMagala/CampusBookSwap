import pool from "../config/db.js";
import upload from "../middleware/upload.js";
import cloudinary from "../config/cloudinary.js";

// 1️⃣ Add a new book (with Cloudinary upload)
export const addBook = async (req, res) => {
  try {
    const {
      title,
      author,
      description,
      price,
      condition,
      category,
      publication_year, // ✅ NEW
    } = req.body;

    const user_id = req.user.id;

    const image_url = req.file ? req.file.path : null;
    const public_id = req.file ? req.file.filename : null;

    const query = `
      INSERT INTO books (
        user_id,
        title,
        author,
        description,
        price,
        condition,
        category,
        publication_year,
        image_url,
        public_id
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
      RETURNING *;
    `;

    const values = [
      user_id,
      title,
      author,
      description,
      price,
      condition,
      category,
      publication_year || null, // safe fallback
      image_url,
      public_id,
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      message: "Book added successfully",
      book: result.rows[0],
    });
  } catch (error) {
    console.error("Error adding book:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// export const addBook = async (req, res) => {
//   try {
//     const { title, author, description, price, condition, category } = req.body;
//     const user_id = req.user.id; // from JWT

//     // Cloudinary provides the full hosted URL automatically
//     const image_url = req.file ? req.file.path : null;
//     const public_id = req.file ? req.file.filename : null; // Cloudinary gives this automatically

//     const query = `
//       INSERT INTO books (user_id, title, author, description, price, condition, category, image_url,public_id)
//       VALUES ($1, $2, $3, $4, $5, $6, $7, $8,$9)
//       RETURNING *;
//     `;
//     const values = [
//       user_id,
//       title,
//       author,
//       description,
//       price,
//       condition,
//       category,
//       image_url,
//       public_id,
//     ];
//     const result = await pool.query(query, values);

//     res
//       .status(201)
//       .json({ message: "Book added successfully", book: result.rows[0] });
//   } catch (error) {
//     console.error("Error adding book:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// 2️⃣ Get all books (for main feed)
export const getAllBooks = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM books ORDER BY created_at DESC;"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error fetching books:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 3️⃣ Get books for the logged-in user
export const getUserBooks = async (req, res) => {
  try {
    const user_id = req.user.id;
    console.log(req.user);
    const result = await pool.query(
      "SELECT * FROM books WHERE user_id = $1 ORDER BY created_at DESC;",
      [user_id]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error fetching user books:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 4️⃣ Update a book

export const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      author,
      description,
      price,
      condition,
      category,
      publication_year, // Matches your DB column
      is_available,
    } = req.body;

    const user_id = req.user.id;

    // 1. Check ownership
    const existing = await pool.query(
      "SELECT * FROM books WHERE id = $1 AND user_id = $2;",
      [id, user_id]
    );

    if (existing.rows.length === 0) {
      return res
        .status(403)
        .json({ message: "You can only update your own books" });
    }

    let image_url = existing.rows[0].image_url;
    let public_id = existing.rows[0].public_id;

    // 2. Handle Image Update
    if (req.file) {
      if (public_id) {
        await cloudinary.uploader.destroy(public_id);
      }
      image_url = req.file.path;
      public_id = req.file.filename;
    }

    // 3. Prepare values and handle types
    // Since FormData sends everything as strings, we cast them here
    const finalYear = publication_year
      ? parseInt(publication_year)
      : existing.rows[0].publication_year;

    const finalAvailable = is_available === "true" || is_available === true;

    const query = `
      UPDATE books
      SET
        title = $1,
        author = $2,
        description = $3,
        price = $4,
        condition = $5,
        category = $6,
        publication_year = $7,
        image_url = $8,
        public_id = $9,
        is_available = $10
      WHERE id = $11 AND user_id = $12
      RETURNING *;
    `;

    const values = [
      title || existing.rows[0].title,
      author || existing.rows[0].author,
      description || existing.rows[0].description,
      price || existing.rows[0].price,
      condition || existing.rows[0].condition,
      category || existing.rows[0].category,
      finalYear,
      image_url,
      public_id,
      finalAvailable,
      id,
      user_id,
    ];

    const result = await pool.query(query, values);

    res.status(200).json({
      message: "Book updated successfully",
      book: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 5️⃣ Delete a book

export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const existing = await pool.query(
      "SELECT * FROM books WHERE id=$1 AND user_id=$2;",
      [id, user_id]
    );

    if (existing.rows.length === 0) {
      return res
        .status(403)
        .json({ message: "You can only delete your own books" });
    }

    const { public_id } = existing.rows[0];
    if (public_id) {
      await cloudinary.uploader.destroy(public_id);
    }

    await pool.query("DELETE FROM books WHERE id=$1 AND user_id=$2;", [
      id,
      user_id,
    ]);

    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    console.error("Error deleting book:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const markBookExchanged = async (req, res) => {
  const bookId = req.params.id;

  try {
    const query = `
      UPDATE books 
      SET is_available = FALSE
      WHERE id = $1
      RETURNING *;
    `;

    const result = await pool.query(query, [bookId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json({
      message: "Book marked as exchanged",
      book: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const markBookAsAvailable = async (req, res) => {
  const bookId = req.params.id;

  try {
    const query = `
      UPDATE books 
      SET is_available = TRUE
      WHERE id = $1
      RETURNING *;
    `;

    const result = await pool.query(query, [bookId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.json({
      message: "Book marked as available",
      book: result.rows[0],
    });
  } catch (error) {
    console.error("Error updating book:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// // GET book details: book + owner info + likes_count
// export const getBookDetails = async (req, res) => {
//   const bookId = req.params.id;
//   try {
//     const bookQ = `SELECT b.*, u.username AS owner_username, u.email AS owner_email
//                    FROM books b
//                    JOIN users u ON u.id = b.user_id
//                    WHERE b.id = $1`;
//     const { rows } = await pool.query(bookQ, [bookId]);
//     if (!rows[0]) return res.status(404).json({ message: "Not found" });

//     const book = rows[0];

//     // likes count
//     const likesRes = await pool.query(
//       "SELECT COUNT(*)::int AS likes_count FROM book_likes WHERE book_id = $1",
//       [bookId]
//     );

//     // optionally detect whether current user liked this book (if auth)
//     let userLiked = false;
//     if (req.user?.id) {
//       const liked = await pool.query(
//         "SELECT 1 FROM book_likes WHERE book_id = $1 AND user_id = $2",
//         [bookId, req.user.id]
//       );
//       userLiked = liked.rows.length > 0;
//     }

//     return res.json({
//       book,
//       likes_count: likesRes.rows[0].likes_count,
//       user_liked: userLiked,
//     });
//   } catch (err) {
//     console.error("Get book details error:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

// GET book details: book + owner info + likes_count + whether current user liked it
export const getBookDetails = async (req, res) => {
  const bookId = req.params.id;

  try {
    // 1. Fetch book + owner info
    const bookQuery = `
      SELECT 
        b.*,
        b.user_id AS owner_id,
        u.username AS owner_username,
        u.email AS owner_email
      FROM books b
      JOIN users u ON u.id = b.user_id
      WHERE b.id = $1
    `;

    const { rows } = await pool.query(bookQuery, [bookId]);

    if (!rows.length) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = rows[0];

    // 2. Likes count + whether current user liked
    const likesQuery = `
      SELECT 
        COUNT(*)::int AS likes_count,
        BOOL_OR(user_id = $2)::boolean AS user_liked
      FROM book_likes 
      WHERE book_id = $1
    `;

    const likesRes = await pool.query(likesQuery, [
      bookId,
      req.user?.id || null,
    ]);

    return res.json({
      book,
      likes_count: likesRes.rows[0].likes_count,
      user_liked: likesRes.rows[0].user_liked || false,
    });
  } catch (err) {
    console.error("Get book details error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// export const getBookDetails = async (req, res) => {
//   const bookId = req.params.id;

//   try {
//     // 1. fetch book + owner
//     const bookQuery = `
//       SELECT b.*, u.username AS owner_username, u.email AS owner_email
//       FROM books b
//       JOIN users u ON u.id = b.user_id
//       WHERE b.id = $1
//     `;
//     const { rows } = await pool.query(bookQuery, [bookId]);
//     if (!rows[0]) return res.status(404).json({ message: "Not found" });

//     const book = rows[0];

//     // 2. likes count
//     const likesQuery = `
//       SELECT
//         COUNT(*)::int AS likes_count,
//         BOOL_OR(user_id = $2)::boolean AS user_liked
//       FROM book_likes
//       WHERE book_id = $1
//     `;
//     const likesRes = await pool.query(likesQuery, [
//       bookId,
//       req.user?.id || null,
//     ]);

//     return res.json({
//       book,
//       likes_count: likesRes.rows[0].likes_count,
//       user_liked: likesRes.rows[0].user_liked || false,
//     });
//   } catch (err) {
//     console.error("Get book details error:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

// TOGGLE like (add or remove)
export const toggleLike = async (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  try {
    // If exists -> remove, else add
    const exists = await pool.query(
      "SELECT id FROM book_likes WHERE book_id = $1 AND user_id = $2",
      [bookId, userId]
    );

    if (exists.rows.length > 0) {
      await pool.query(
        "DELETE FROM book_likes WHERE book_id = $1 AND user_id = $2",
        [bookId, userId]
      );
      // return new count
      const cnt = await pool.query(
        "SELECT COUNT(*)::int AS likes_count FROM book_likes WHERE book_id = $1",
        [bookId]
      );
      return res.json({ liked: false, likes_count: cnt.rows[0].likes_count });
    } else {
      await pool.query(
        "INSERT INTO book_likes (user_id, book_id) VALUES ($1, $2) RETURNING id",
        [userId, bookId]
      );
      const cnt = await pool.query(
        "SELECT COUNT(*)::int AS likes_count FROM book_likes WHERE book_id = $1",
        [bookId]
      );
      return res.json({ liked: true, likes_count: cnt.rows[0].likes_count });
    }
  } catch (err) {
    console.error("Toggle like error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

//Like book
export const likeBook = async (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;

  try {
    // Insert like (if duplicate → DB will block)
    await pool.query(
      "INSERT INTO book_likes (user_id, book_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [userId, bookId]
    );

    const cnt = await pool.query(
      "SELECT COUNT(*)::int AS likes_count FROM book_likes WHERE book_id = $1",
      [bookId]
    );

    return res.json({
      liked: true,
      likes_count: cnt.rows[0].likes_count,
    });
  } catch (err) {
    console.error("LIKE ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// unlikeBOOK
export const unlikeBook = async (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;

  try {
    await pool.query(
      "DELETE FROM book_likes WHERE user_id = $1 AND book_id = $2",
      [userId, bookId]
    );

    const cnt = await pool.query(
      "SELECT COUNT(*)::int AS likes_count FROM book_likes WHERE book_id = $1",
      [bookId]
    );

    return res.json({
      liked: false,
      likes_count: cnt.rows[0].likes_count,
    });
  } catch (err) {
    console.error("UNLIKE ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// GET comments for book
export const getComments = async (req, res) => {
  const bookId = req.params.id;
  try {
    const q = `
      SELECT c.id, c.content, c.created_at, u.id as user_id, u.username
      FROM book_comments c
      JOIN users u ON u.id = c.user_id
      WHERE c.book_id = $1
      ORDER BY c.created_at DESC
    `;
    const { rows } = await pool.query(q, [bookId]);
    return res.json(rows);
  } catch (err) {
    console.error("Get comments error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// POST comment
export const addComment = async (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  const { content } = req.body;
  if (!content || !content.trim())
    return res.status(400).json({ message: "Empty comment" });

  try {
    const q = `INSERT INTO book_comments (user_id, book_id, content) VALUES ($1,$2,$3) RETURNING *`;
    const { rows } = await pool.query(q, [userId, bookId, content]);
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Add comment error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Add to cart
export const addToCart = async (req, res) => {
  const bookId = req.params.id;
  const userId = req.user.id;
  try {
    // upsert (do nothing if exists)
    await pool.query(
      `INSERT INTO carts (user_id, book_id) VALUES ($1, $2) ON CONFLICT (user_id, book_id) DO NOTHING`,
      [userId, bookId]
    );
    return res.json({ message: "Added to cart" });
  } catch (err) {
    console.error("Add to cart error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getCartItems = async (req, res) => {
  const userId = req.user.id;

  try {
    const query = `
      SELECT 
        b.*,
        u.username AS owner_username,
        u.email AS owner_email
      FROM carts c
      JOIN books b ON b.id = c.book_id
      JOIN users u ON u.id = b.user_id
      WHERE c.user_id = $1
      ORDER BY c.id DESC
    `;

    const { rows } = await pool.query(query, [userId]);
    return res.json(rows);
  } catch (err) {
    console.error("Get cart error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// export const getCartItems = async (req, res) => {
//   const userId = req.user.id;

//   try {
//     const query = `
//       SELECT b.*
//       FROM carts c
//       JOIN books b ON b.id = c.book_id
//       WHERE c.user_id = $1
//       ORDER BY c.id DESC
//     `;

//     const { rows } = await pool.query(query, [userId]);

//     return res.json(rows);
//   } catch (err) {
//     console.error("Get cart error:", err);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

export const removeFromCart = async (req, res) => {
  const userId = req.user.id;
  const bookId = req.params.id;

  try {
    await pool.query(`DELETE FROM carts WHERE user_id = $1 AND book_id = $2`, [
      userId,
      bookId,
    ]);

    return res.json({ message: "Removed from cart" });
  } catch (err) {
    console.error("Remove cart error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  const userId = req.user.id;

  try {
    await pool.query("DELETE FROM carts WHERE user_id = $1", [userId]);

    return res.json({ message: "Cart cleared" });
  } catch (err) {
    console.error("Clear cart error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const searchBooks = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim() === "") {
    return res.status(400).json({ message: "Search query is required" });
  }

  try {
    const { rows } = await pool.query(
      `
      SELECT *
      FROM books
      WHERE is_available = true
        AND (
          title ILIKE $1
          OR author ILIKE $1
          OR category ILIKE $1
        )
      ORDER BY created_at DESC
      `,
      [`%${q}%`]
    );

    res.json(rows);
  } catch (err) {
    console.error("Search books error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Search books belonging to the logged-in user
export const searchUserBooks = async (req, res) => {
  const userId = req.user.id;
  const { q } = req.query;

  if (!q || q.trim() === "") {
    return res.status(400).json({ message: "Search query is required" });
  }

  try {
    const { rows } = await pool.query(
      `
      SELECT *
      FROM books
      WHERE user_id = $1
        AND (
          title ILIKE $2
          OR author ILIKE $2
          OR category ILIKE $2
        )
      ORDER BY created_at DESC
      `,
      [userId, `%${q}%`]
    );

    res.json(rows);
  } catch (error) {
    console.error("Search user books error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
