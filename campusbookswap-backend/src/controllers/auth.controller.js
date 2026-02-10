import bcrypt from "bcrypt";
import pool from "../config/db.js";
import { generateToken } from "../utils/jwt.js";

// Register user
export const signupUser = async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.status(400).json({ message: "All fields are required" });

  try {
    // Check if email already exists
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    if (existingUser.rows.length > 0)
      return res.status(400).json({ message: "Email already registered" });
    const existingUsername = await pool.query(
      "SELECT * FROM users WHERE username = $1",
      [username]
    );
    if (existingUsername.rows.length > 0)
      return res.status(400).json({ message: "Username already taken" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const result = await pool.query(
      "INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *",
      [username, email, hashedPassword]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    return res.status(201).json({ user, token });
  } catch (error) {
    console.error("Error registering user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Login user
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "All fields are required" });

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    const user = result.rows[0];

    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });
    // Check if username already exists

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid email or password" });

    if (!user.is_active) {
      return res
        .status(403)
        .json({ message: "Account suspended. Contact support." });
    }

    const token = generateToken(user);

    return res.status(200).json({ user, token });
  } catch (error) {
    console.error("Error logging in user:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email, is_active 
       FROM users 
       WHERE id = $1`,
      [req.user.id]
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
  } catch (error) {
    console.error("Get me error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// // src/controllers/auth.controller.js
// import bcrypt from "bcrypt";
// import pool from "../config/db.js";
// import { generateToken } from "../utils/jwt.js";

// const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || "10", 10);

// export const registerUser = async (req, res) => {
//   const { username, email, password } = req.body;

//   if (!username || !email || !password) {
//     return res.status(400).json({ message: "All fields are required" });
//   }

//   try {
//     // Optional: validate email/password shape with a validator here

//     // Pre-check (user-friendly)
//     const { rows: existing } = await pool.query(
//       "SELECT id FROM users WHERE email = $1",
//       [email]
//     );
//     if (existing.length > 0) {
//       return res.status(409).json({ message: "Email already registered" }); // 409 Conflict
//     }

//     const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

//     // Insert user — explicitly return only safe columns
//     const insertQuery = `
//       INSERT INTO users (username, email, password)
//       VALUES ($1, $2, $3)
//       RETURNING id, username, email, avatar, created_at
//     `;
//     const { rows } = await pool.query(insertQuery, [
//       username,
//       email,
//       hashedPassword,
//     ]);
//     const user = rows[0];

//     const token = generateToken({ id: user.id, email: user.email });

//     return res.status(201).json({ user, token });
//   } catch (error) {
//     // If duplicate key error due to race condition
//     if (error.code === "23505") {
//       return res.status(409).json({ message: "Email already registered" });
//     }
//     console.error("Error registering user:", error);
//     return res.status(500).json({ message: "Server error" });
//   }
// };

// export const loginUser = async (req, res) => {
//   const { email, password } = req.body;
//   if (!email || !password)
//     return res.status(400).json({ message: "All fields are required" });

//   try {
//     const { rows } = await pool.query(
//       "SELECT id, username, email, password FROM users WHERE email = $1",
//       [email]
//     );
//     const user = rows[0];
//     if (!user) return res.status(401).json({ message: "Invalid credentials" });

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch)
//       return res.status(401).json({ message: "Invalid credentials" });

//     // Do not return password
//     const { password: _pw, ...userSafe } = user;
//     const token = generateToken({ id: userSafe.id, email: userSafe.email });

//     return res.status(200).json({ user: userSafe, token });
//   } catch (error) {
//     console.error("Error logging in user:", error);
//     return res.status(500).json({ message: "Server error" });
//   }
// };
