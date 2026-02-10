<<<<<<< HEAD

# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- # [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

# Graduation-Project

University 2nd hand book exchange and selling platform

> > > > > > > a5406e12986dca7cbfed9b9ec5595f9324278280

//NEW CHANGES
📚 CampusBookSwap — Feature Development Summary
(Development log: Monday → Today)

This README documents all features built this week for the CampusBookSwap mobile application — including the new Book Details View, Likes System, Comments System, UI updates, backend endpoints, and React Query integration.

It is designed to be placed directly in your GitHub repository.

🚀 Overview

CampusBookSwap is a mobile app (Expo + React Native) that allows university students to upload books, browse books, like books, comment on them, chat with the owner, and add books to their cart.

This document summarizes all the new features and updates added from Monday until today:

✅ New Features Added

Full Book Details Screen

Likes system (with persistent toggle state)

Comments system (add + view comments)

Book created date displayed

Similar books section

Add to Cart option

Contact Owner button

Navigation back button

Keyboard-safe, fully scrollable UI

Improved UI theme (#FFF8EF background color)

React Query synchronization

🧱 Technologies Used

Frontend: React Native (Expo), React Navigation, React Query, Axios

Backend: Node.js, Express.js, PostgreSQL

Database: pg / pooled connections

Auth: JWT middleware

🛠️ Backend Development
1️⃣ Database Updates

We added new fields to support likes, comments, and cart table

-- 1) likes table (each user can like a book once)
CREATE TABLE IF NOT EXISTS book_likes (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
created_at TIMESTAMP DEFAULT NOW(),
UNIQUE(user_id, book_id)
);

-- 2) comments table
CREATE TABLE IF NOT EXISTS book_comments (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
content TEXT NOT NULL,
created_at TIMESTAMP DEFAULT NOW()
);

-- 3) cart table (simple per-user cart storing book ids)
CREATE TABLE IF NOT EXISTS carts (
id SERIAL PRIMARY KEY,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
book_id INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
created_at TIMESTAMP DEFAULT NOW(),
UNIQUE(user_id, book_id)
);

2️⃣ Backend Routes Added
✔ Get Book Details

GET /api/books/:id

Returns:

{
"book": { ... },
"likes_count": 3,
"user_liked": true,
"comments": [...],
"created_at": "2025-01-10T10:30:00Z"
}

✔ Toggle Like

POST /api/books/:id/like

Handles liking/unliking a book.

Returns:

{
"liked": true,
"likes_count": 4
}

✔ Comments

GET /api/books/:id/comments
POST /api/books/:id/comments

Backend handles:

Fetching comments

Inserting comments

Returning updated list

🎨 Frontend Development
1️⃣ Book Details Screen

The screen now includes:

📌 Top Section

Full-width high-quality image

Book title

Author

Upload date

❤️ Likes + Counts

Persistent red heart when liked

Count updates instantly

Navigation back still keeps state

💬 Comments

Comment count

Comment list

Add comment text input

Keyboard avoids covering text input

🛒 Actions

Add to cart

Contact owner

📑 Bottom Sections (Tabs)

Details

Comments

Similar Books

2️⃣ React Query Setup
Book Details Query
export const useBookDetails = (bookId) =>
useQuery({
queryKey: ["book", bookId],
queryFn: () => getBookDetails(bookId),
enabled: !!bookId,
});

Toggle Like Mutation
export const useToggleLike = (bookId) => {
const qc = useQueryClient();

return useMutation({
mutationFn: () => toggleBookLike(bookId),
onSuccess: (data) => {
qc.setQueryData(["book", bookId], (old) => {
if (!old) return old;
return {
...old,
likes_count: data.likes_count,
user_liked: data.liked
};
});

      qc.invalidateQueries(["books"]);
      qc.invalidateQueries(["userBooks"]);
    },

});
};

This ensures:

✔ Heart stays red
✔ Likes count persists
✔ No flicker on toggle
✔ State stays correct after navigating back
3️⃣ UI/UX Enhancements
✔ Background color updated

#FFF8EF

✔ ScrollView + KeyboardAvoidingView

Ensures:

Content scrolls

Keyboard never covers the comment box

✔ Navigation

Added fully functional Back button

Screen transitions smoothly

📦 Project Structure (Relevant Parts)
frontend/
src/
api/
books.js
screens/
BookDetailsScreen.js
hooks/
useBookDetails.js
useToggleLike.js

backend/
routes/
books.js
controllers/
booksController.js
db/
migrations/
