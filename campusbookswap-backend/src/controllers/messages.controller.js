import pool from "../config/db.js";
import axios from "axios";
import { encrypt, decrypt } from "../utils/encryption.js";

// --- Helper: Send Push Notification via Expo ---
const sendPushNotification = async (tokens, title, body, data) => {
  // Filter out invalid or null tokens
  const validTokens = tokens.filter((t) => t && t.startsWith("ExponentPushToken"));

  if (validTokens.length === 0) return;

  const message = {
    to: validTokens,
    sound: "default",
    title: title,
    body: body,
    data: data,
  };

  try {
    await axios.post("https://exp.host/--/api/v2/push/send", message, {
      headers: {
        Accept: "application/json",
        "Accept-encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error sending push notification:", error);
  }
};

// --- Controllers ---

// Send a private message
export const sendPrivateMessage = async (req, res) => {
  const senderId = req.user.id;
  const { receiver_id, content } = req.body;

  try {
    // 1. Encrypt content before saving to DB
    const encryptedContent = encrypt(content);

    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [senderId, receiver_id, encryptedContent]
    );

    // 2. Decrypt the result immediately so the sender sees the message correctly in response
    const sentMessage = result.rows[0];
    sentMessage.content = decrypt(sentMessage.content);

    res.status(201).json({
      message: "Message sent successfully",
      data: sentMessage,
    });

    // 3. Notification Logic
    // Fetch sender's name and receiver's push token
    const [senderRes, receiverRes] = await Promise.all([
      pool.query("SELECT username FROM users WHERE id = $1", [senderId]),
      pool.query("SELECT push_token FROM users WHERE id = $1", [receiver_id]),
    ]);

    const senderName = senderRes.rows[0]?.username || "Someone";
    const receiverToken = receiverRes.rows[0]?.push_token;

    if (receiverToken) {
      await sendPushNotification(
        [receiverToken],
        senderName,
        content, // Send original plain text in notification body
        { type: "private", senderId: senderId }
      );
    }
  } catch (error) {
    console.error("Error sending message:", error);
    // Use !headersSent to avoid crashing if res was already sent
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};

// Send a group message
export const sendGroupMessage = async (req, res) => {
  const senderId = req.user.id;
  const { groupId } = req.params;
  const { content } = req.body;

  try {
    // Verify the sender is a group member
    const memberCheck = await pool.query(
      "SELECT * FROM group_members WHERE group_id = $1 AND user_id = $2",
      [groupId, senderId]
    );

    if (memberCheck.rows.length === 0) {
      return res
        .status(403)
        .json({ message: "You are not a member of this group" });
    }

    // Encrypt content
    const encryptedContent = encrypt(content);

    const result = await pool.query(
      `INSERT INTO messages (sender_id, group_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [senderId, groupId, encryptedContent]
    );

    // Decrypt for response
    const sentMessage = result.rows[0];
    sentMessage.content = decrypt(sentMessage.content);

    res.status(201).json({
      message: "Message sent to group successfully",
      data: sentMessage,
    });
  } catch (error) {
    console.error("Error sending group message:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all private messages between two users
export const getPrivateMessages = async (req, res) => {
  const userId = req.user.id;
  const { receiverId } = req.params;

  try {
    const result = await pool.query(
      `SELECT * FROM messages
       WHERE (sender_id = $1 AND receiver_id = $2)
          OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [userId, receiverId]
    );

    // Decrypt messages before sending to frontend
    const decryptedMessages = result.rows.map(msg => ({
      ...msg,
      content: decrypt(msg.content)
    }));

    res.status(200).json(decryptedMessages);
  } catch (error) {
    console.error("Error fetching private messages:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all messages for a specific group
export const getGroupMessages = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      `SELECT m.*, u.username AS sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.group_id = $1
       ORDER BY m.created_at ASC`,
      [groupId]
    );

    // Decrypt messages
    const decryptedMessages = result.rows.map(msg => ({
      ...msg,
      content: decrypt(msg.content)
    }));

    res.status(200).json(decryptedMessages);
  } catch (error) {
    console.error("Error fetching group messages:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Verify user exists by email
export const verifyUserByEmail = async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      "SELECT id, username, email, profile_image FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Username doesn't exist. Try again." });
    }

    res.status(200).json({ user: result.rows[0] });
  } catch (error) {
    console.error("Error verifying user:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all conversations for a user with last message preview
export const getConversations = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT DISTINCT ON (other_user_id)
        other_user_id,
        u.username,
        u.email,
        u.profile_image,
        m.content AS last_message,
        m.created_at AS last_message_time,
        m.sender_id = $1 AS is_sent_by_me
       FROM (
         SELECT 
           CASE 
             WHEN sender_id = $1 THEN receiver_id
             ELSE sender_id
           END AS other_user_id,
           content,
           created_at,
           sender_id
         FROM messages
         WHERE (sender_id = $1 OR receiver_id = $1) 
           AND group_id IS NULL
       ) AS m
       JOIN users u ON u.id = m.other_user_id
       ORDER BY other_user_id, m.created_at DESC`,
      [userId]
    );

    // Decrypt the 'last_message' preview
    const decryptedConversations = result.rows.map(conv => ({
      ...conv,
      last_message: decrypt(conv.last_message)
    }));

    res.status(200).json(decryptedConversations);
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ message: "Server error" });
  }
};