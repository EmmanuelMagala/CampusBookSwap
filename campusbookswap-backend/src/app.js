import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { clerkMiddleware } from "@clerk/express";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import dotenv from "dotenv";
import { logger } from "./utils/logger.js";

// Routes
import authRoutes from "./routes/auth.routes.js";
import bookRoutes from "./routes/book.routes.js";
import groupRoutes from "./routes/groups.routes.js";
import messageRoutes from "./routes/messages.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import adminUsersRoutes from "./routes/adminUsers.routes.js";
import adminBooksRoutes from "./routes/adminBooks.routes.js";
import adminGroupRoutes from "./routes/adminGroups.routes.js";
import webhookRoutes from "./routes/webhooks.routes.js";
import boookSearchRoutes from "./routes/bookSearchRoutes.js"; // merged
import { syncUser } from "./middleware/syncUser.js";

dotenv.config();

const app = express();

// Security & performance middlewares
app.use(helmet());
app.use(cors());
app.use(compression());

// Logging (only in development)
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("tiny"));
}

// Webhooks must receive the raw request body for signature verification.
app.use("/api/webhooks", webhookRoutes);

// Parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(clerkMiddleware());
app.use(syncUser);

// Static files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api", boookSearchRoutes);

// Admin routes
app.use("/api/admin", adminUsersRoutes);
app.use("/api/admin-books", adminBooksRoutes);
app.use("/api/admin-groups", adminGroupRoutes);

// Health check (useful for deployment)
app.get("/", (req, res) => {
  res.status(200).json({ message: "📚 Campus Book Swap API is running" });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error("Unhandled application error", err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

export default app;
