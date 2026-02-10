📚 CampusBookSwap Backend

Backend service for CampusBookSwap, a platform that allows university students to exchange, sell, and discover books within their campus community.
Built using Node.js, Express, PostgreSQL, and Cloudinary for image storage.

🗂️ Project Structure
src/
├── config/
│ ├── db.js → PostgreSQL connection setup
│ ├── cloudinary.js → Cloudinary configuration
│
├── middleware/
│ ├── authMiddleware.js → Verifies JWT tokens
│ ├── upload.js → Multer + Cloudinary upload setup
│
├── controllers/
│ ├── auth.controller.js → Handles signup, login, JWT logic
│ ├── book.controller.js → Handles CRUD for books
│ ├── groups.controller.js → Group and group messages logic
│ ├── messages.controller.js → Private messaging logic
│ ├── settings.controller.js → Profile, password, preferences updates
│
├── routes/
│ ├── auth.routes.js
│ ├── book.routes.js
│ ├── groups.routes.js
│ ├── messages.routes.js
│ ├── settings.routes.js
│
├── server.js (or app.js) → Entry point (starts Express server)

⚙️ Environment Variables

Create a .env file in the root directory:

PORT=5000

# Database connection

DB_USER=postgres
DB_PASSWORD=yourpassword
DB_HOST=localhost
DB_PORT=5432
DB_NAME=campusbookswap

# JWT secret

JWT_SECRET=your_jwt_secret_key

# Cloudinary credentials

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

📦 Installation Guide
1️⃣ Clone the repository
git clone https://github.com/yourusername/campusbookswap-backend.git
cd campusbookswap-backend

2️⃣ Install dependencies
npm install

3️⃣ Setup environment variables

Create a .env file and add all the keys shown above.

4️⃣ Initialize the database

Make sure PostgreSQL is installed and running.
Create the database:

CREATE DATABASE campusbookswap;

Run your SQL migrations (tables for users, books, messages, groups, etc.).

5️⃣ Start the server

Development:

npm run dev

Production:

npm start

Your server should now be running at:
👉 http://localhost:5000

🧰 Third-Party Libraries Used
Package Purpose
express Core framework for building REST APIs
pg PostgreSQL client for Node.js
dotenv Manage environment variables
jsonwebtoken Generate and verify JWT tokens
bcryptjs Hash and compare passwords securely
multer Handle file uploads
multer-storage-cloudinary Upload files directly to Cloudinary
cloudinary Store and manage images in the cloud
helmet Add security headers
compression Compress HTTP responses
cors Handle cross-origin requests
morgan HTTP request logging
nodemon Auto-restarts server during development
🔐 Authentication Middleware

All protected routes use:

import { authenticateToken } from "../middleware/authMiddleware.js";

This middleware verifies JWT tokens sent in the Authorization header as:

Authorization: Bearer <token>

📡 API Routes Summary
Route Method Description Auth Required
/api/auth/signup POST Register a user ❌
/api/auth/login POST Login and receive token ❌
/api/books/add POST Add new book (with image) ✅
/api/books/:id PUT Update book details ✅
/api/books/:id DELETE Delete book ✅
/api/messages/private POST Send private message ✅
/api/groups POST Create or join group ✅
/api/settings/profile PUT Update profile info ✅
/api/settings/email PUT Change user email ✅
/api/settings/password PUT Change password ✅
/api/settings/preferences PUT Update user preferences ✅
🧪 Testing (Postman)

You can use Postman or Thunder Client to test endpoints.
Make sure to include the Authorization header for protected routes.

Example:

Authorization: Bearer your_jwt_token

✅ All routes have been tested and verified with success responses.

🌩 Cloudinary Image Upload

All images (books and avatars) are uploaded directly to your Cloudinary folder:

campusbookswap_uploads/

Cloudinary automatically provides:

image_url: The hosted image URL

public_id: Used for deleting or updating images

🧠 Notes for Developers

Always run the backend first before connecting the mobile app.

Keep your .env file private — never commit it.

Ensure Cloudinary credentials are valid.

Use Postman collections for endpoint testing.

To reset your DB, clear tables or re-run migrations.

🔧 Development Tools
Recommended VSCode Extensions

REST Client – test APIs directly from VSCode

ESLint + Prettier – keep your code clean

DotENV – syntax highlighting for .env files

👥 How to Contribute

Clone the repo

Create a new branch

git checkout -b feature-name

Commit your changes

git commit -m "Add new feature"

Push and open a pull request

🧑‍💻 Maintainer

CampusBookSwap Backend
Developed by: Emmanuel Magala & Team
📧 your-email@example.com

🌐 Built with ❤️ using Node.js, Express, PostgreSQL, and Cloudinary.
