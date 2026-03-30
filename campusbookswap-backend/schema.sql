-- ============================================================
-- CampusBookSwap — Supabase Schema
-- ============================================================
-- Changes from original pgAdmin schema:
--   - password column REMOVED from users (Clerk owns auth)
--   - profile_image column REMOVED from users (duplicate of avatar_url)
--   - role column KEPT as a local copy for DB-level admin queries
--   - clerk_user_id column ADDED to users (links Clerk identity to DB row)
--   - All OWNER TO postgres clauses removed (not valid on Supabase)
--   - All sequences converted to GENERATED ALWAYS AS IDENTITY
--   - Duplicate users_email_unique constraint removed
--   - Session-level SET statements removed
-- ============================================================


-- ------------------------------------------------------------
-- USERS
-- ------------------------------------------------------------
CREATE TABLE public.users (
    id                INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    clerk_user_id     TEXT UNIQUE,                          -- set by Clerk webhook on user.created
    username          VARCHAR(50)  NOT NULL UNIQUE,
    email             VARCHAR(100) NOT NULL UNIQUE,
    bio               TEXT,
    avatar_url        TEXT,
    cloudinary_public_id TEXT,                              -- Cloudinary public_id for avatar
    notifications     BOOLEAN DEFAULT false,
    private_profile   BOOLEAN DEFAULT false,
    language          VARCHAR(50)  DEFAULT 'en',
    role              VARCHAR(20)  DEFAULT 'user',          -- 'user' | 'admin' (mirrors Clerk publicMetadata)
    is_active         BOOLEAN DEFAULT true,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_role   ON public.users USING btree (role);
CREATE INDEX idx_users_active ON public.users USING btree (is_active);


-- ------------------------------------------------------------
-- BOOKS
-- ------------------------------------------------------------
CREATE TABLE public.books (
    id                INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id           INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    title             VARCHAR(150) NOT NULL,
    author            VARCHAR(100),
    description       TEXT,
    price             NUMERIC(10,2),
    condition         VARCHAR(50),
    category          VARCHAR(50),
    publication_year  INTEGER,
    image_url         TEXT,
    cloudinary_public_id VARCHAR(255),                     -- Cloudinary public_id for book image
    is_available      BOOLEAN DEFAULT true,
    is_active         BOOLEAN DEFAULT true,
    admin_note        TEXT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP
);


-- ------------------------------------------------------------
-- BOOK IMAGES  (additional images per book)
-- ------------------------------------------------------------
CREATE TABLE public.book_images (
    id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    book_id   INTEGER REFERENCES public.books(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL
);


-- ------------------------------------------------------------
-- BOOK LIKES
-- ------------------------------------------------------------
CREATE TABLE public.book_likes (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    book_id    INTEGER NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT now(),
    UNIQUE (user_id, book_id)
);


-- ------------------------------------------------------------
-- BOOK COMMENTS
-- ------------------------------------------------------------
CREATE TABLE public.book_comments (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    book_id    INTEGER NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    content    TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT now()
);


-- ------------------------------------------------------------
-- CARTS
-- ------------------------------------------------------------
CREATE TABLE public.carts (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    book_id    INTEGER NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT now(),
    UNIQUE (user_id, book_id)
);


-- ------------------------------------------------------------
-- GROUPS
-- ------------------------------------------------------------
CREATE TABLE public.groups (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    created_by  INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ------------------------------------------------------------
-- GROUP MEMBERS
-- ------------------------------------------------------------
CREATE TABLE public.group_members (
    id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    group_id  INTEGER REFERENCES public.groups(id) ON DELETE CASCADE,
    user_id   INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (group_id, user_id)
);


-- ------------------------------------------------------------
-- MESSAGES  (DMs and group messages)
-- ------------------------------------------------------------
CREATE TABLE public.messages (
    id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sender_id   INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    receiver_id INTEGER REFERENCES public.users(id) ON DELETE CASCADE,
    group_id    INTEGER REFERENCES public.groups(id) ON DELETE CASCADE,
    content     TEXT NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ------------------------------------------------------------
-- FAQS
-- ------------------------------------------------------------
CREATE TABLE public.faqs (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    question   TEXT NOT NULL,
    answer     TEXT NOT NULL,
    tags       TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ------------------------------------------------------------
-- VIEW: available_books
-- ------------------------------------------------------------
CREATE VIEW public.available_books AS
SELECT
    b.id        AS book_id,
    b.title,
    b.author,
    b.price,
    b.condition,
    b.category,
    u.username  AS owner
FROM public.books b
JOIN public.users u ON b.user_id = u.id
WHERE b.is_available = true;


-- ============================================================
-- SEED DATA
-- Only non-user tables. Users will be created fresh via the
-- Clerk webhook (user.created event) when people sign up.
-- ============================================================

INSERT INTO public.faqs (question, answer, tags) VALUES
('How do I swap a book?',  'Go to the book page and click Swap.',         '{swap,books}'),
('How do I sell a book?',  'Click Sell when creating a book listing.',     '{sell}'),
('Can I deliver books?',   'Yes, delivery between campuses is supported.', '{delivery}');