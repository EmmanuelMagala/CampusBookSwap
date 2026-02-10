-- ==============================
-- DATABASE: campusbook
-- SCHEMA: CampusBookSwap
-- ==============================

-- Drop existing tables (for testing only)
DROP TABLE IF EXISTS group_members, messages, groups, book_images, books, users CASCADE;


-- ====================================
-- USERS TABLE
-- ====================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  profile_image TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================
-- BOOKS TABLE
-- ====================================
CREATE TABLE books (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(150) NOT NULL,
  author VARCHAR(100),
  description TEXT,
  price DECIMAL(10,2),
  condition VARCHAR(50),
  category VARCHAR(50),
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================
-- BOOK IMAGES TABLE (one-to-many)
-- ====================================
CREATE TABLE book_images (
  id SERIAL PRIMARY KEY,
  book_id INT REFERENCES books(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL
);

-- ====================================
-- GROUPS TABLE
-- ====================================
CREATE TABLE groups (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_by INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================
-- GROUP MEMBERS TABLE (many-to-many)
-- ====================================
CREATE TABLE group_members (
  id SERIAL PRIMARY KEY,
  group_id INT REFERENCES groups(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (group_id, user_id)
);

-- ====================================
-- MESSAGES TABLE
-- ====================================
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  sender_id INT REFERENCES users(id) ON DELETE CASCADE,
  receiver_id INT REFERENCES users(id) ON DELETE CASCADE,
  group_id INT REFERENCES groups(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================
-- SAMPLE VIEW (optional)
-- ====================================
-- View to easily see available books and who listed them
CREATE OR REPLACE VIEW available_books AS
SELECT 
  b.id AS book_id,
  b.title,
  b.author,
  b.price,
  b.condition,
  b.category,
  u.username AS owner
FROM books b
JOIN users u ON b.user_id = u.id
WHERE b.is_available = TRUE;
