import pool from "../config/db.js";
import axios from "axios";
import { encrypt, decrypt } from "../utils/encryption.js";
import { logger } from "../utils/logger.js";

let hasUsersPushTokenColumnPromise;
const HAS_TIMEZONE_PATTERN = /(z|[+-]\d{2}:\d{2})$/i;

const hasUsersPushTokenColumn = async () => {
  if (!hasUsersPushTokenColumnPromise) {
    hasUsersPushTokenColumnPromise = pool
      .query(
        `SELECT 1
         FROM information_schema.columns
         WHERE table_name = 'users' AND column_name = 'push_token'
         LIMIT 1`,
      )
      .then((result) => result.rows.length > 0)
      .catch((error) => {
        hasUsersPushTokenColumnPromise = undefined;
        throw error;
      });
  }

  return hasUsersPushTokenColumnPromise;
};

const serializeTimestamp = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      return null;
    }

    const normalizedValue = trimmedValue.includes("T")
      ? trimmedValue
      : trimmedValue.replace(" ", "T");

    return HAS_TIMEZONE_PATTERN.test(normalizedValue)
      ? normalizedValue
      : `${normalizedValue}Z`;
  }

  return null;
};

const serializeMessage = (message) => ({
  ...message,
  created_at: serializeTimestamp(message?.created_at),
});

const serializeConversation = (conversation) => ({
  ...conversation,
  last_message_time: serializeTimestamp(conversation?.last_message_time),
});

// --- Helper: Send Push Notification via Expo ---
const sendPushNotification = async (tokens, title, body, data) => {
  // Filter out invalid or null tokens
  const validTokens = tokens.filter(
    (t) => t && t.startsWith("ExponentPushToken"),
  );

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
    logger.error("Error sending push notification", error);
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
       RETURNING
         id,
         sender_id,
         receiver_id,
         group_id,
         content,
         to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at`,
      [senderId, receiver_id, encryptedContent],
    );

    // 2. Decrypt the result immediately so the sender sees the message correctly in response
    const sentMessage = serializeMessage({
      ...result.rows[0],
      content: decrypt(result.rows[0].content),
    });

    res.status(201).json({
      message: "Message sent successfully",
      data: sentMessage,
    });

    // Notification delivery is optional. Skip it on schemas that do not store push tokens.
    try {
      if (!(await hasUsersPushTokenColumn())) {
        return;
      }

      const [senderRes, receiverRes] = await Promise.all([
        pool.query("SELECT username FROM users WHERE id = $1", [senderId]),
        pool.query("SELECT push_token FROM users WHERE id = $1", [receiver_id]),
      ]);

      const senderName = senderRes.rows[0]?.username || "Someone";
      const receiverToken = receiverRes.rows[0]?.push_token;

      if (receiverToken) {
        await sendPushNotification([receiverToken], senderName, content, {
          type: "private",
          senderId,
        });
      }
    } catch (notificationError) {
      logger.error("Private message notification skipped", notificationError);
    }
  } catch (error) {
    logger.error("Error sending message", error);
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
      [groupId, senderId],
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
       RETURNING
         id,
         sender_id,
         receiver_id,
         group_id,
         content,
         to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at`,
      [senderId, groupId, encryptedContent],
    );

    // Decrypt for response
    const sentMessage = serializeMessage({
      ...result.rows[0],
      content: decrypt(result.rows[0].content),
    });

    res.status(201).json({
      message: "Message sent to group successfully",
      data: sentMessage,
    });
  } catch (error) {
    logger.error("Error sending group message", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all private messages between two users
export const getPrivateMessages = async (req, res) => {
  const userId = req.user.id;
  const { receiverId } = req.params;

  try {
    const result = await pool.query(
      `SELECT
        id,
        sender_id,
        receiver_id,
        group_id,
        content,
        to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at
       FROM messages
       WHERE (sender_id = $1 AND receiver_id = $2)
          OR (sender_id = $2 AND receiver_id = $1)
       ORDER BY created_at ASC`,
      [userId, receiverId],
    );

    // Decrypt messages before sending to frontend
    const decryptedMessages = result.rows.map((msg) => ({
      ...serializeMessage(msg),
      content: decrypt(msg.content),
    }));

    res.status(200).json(decryptedMessages);
  } catch (error) {
    logger.error("Error fetching private messages", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all messages for a specific group
export const getGroupMessages = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      `SELECT
         m.id,
         m.sender_id,
         m.receiver_id,
         m.group_id,
         m.content,
         to_char(m.created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at,
         u.username AS sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.group_id = $1
       ORDER BY m.created_at ASC`,
      [groupId],
    );

    // Decrypt messages
    const decryptedMessages = result.rows.map((msg) => ({
      ...serializeMessage(msg),
      content: decrypt(msg.content),
    }));

    res.status(200).json(decryptedMessages);
  } catch (error) {
    logger.error("Error fetching group messages", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Verify user exists by email
export const verifyUserByEmail = async (req, res) => {
  const { email } = req.params;

  try {
    const result = await pool.query(
      `SELECT id, username, email, avatar_url AS profile_image, avatar_url
       FROM users
       WHERE email = $1`,
      [email],
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Username doesn't exist. Try again." });
    }

    res.status(200).json({ user: result.rows[0] });
  } catch (error) {
    logger.error("Error verifying user", error);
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
        u.avatar_url AS profile_image,
        u.avatar_url,
        m.content AS last_message,
        to_char(m.created_at_raw, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS last_message_time,
        m.sender_id = $1 AS is_sent_by_me
       FROM (
         SELECT 
           CASE 
             WHEN sender_id = $1 THEN receiver_id
             ELSE sender_id
           END AS other_user_id,
           content,
           created_at AS created_at_raw,
           sender_id
         FROM messages
         WHERE (sender_id = $1 OR receiver_id = $1) 
           AND group_id IS NULL
       ) AS m
       JOIN users u ON u.id = m.other_user_id
       ORDER BY other_user_id, m.created_at_raw DESC`,
      [userId],
    );

    // Decrypt the 'last_message' preview
    const decryptedConversations = result.rows.map((conv) => ({
      ...serializeConversation(conv),
      last_message: decrypt(conv.last_message),
    }));

    res.status(200).json(decryptedConversations);
  } catch (error) {
    logger.error("Error fetching conversations", error);
    res.status(500).json({ message: "Server error" });
  }
};
