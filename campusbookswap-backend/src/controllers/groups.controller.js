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

// --- Group Management Controllers ---

// Create a new group
export const createGroup = async (req, res) => {
  const { name, description } = req.body;
  const userId = req.user.id;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Create the group
    const result = await client.query(
      "INSERT INTO groups (name, description, created_by) VALUES ($1, $2, $3) RETURNING *",
      [name, description, userId],
    );
    const group = result.rows[0];

    // 2. Automatically add creator as a member
    await client.query(
      "INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)",
      [group.id, userId],
    );

    await client.query("COMMIT");

    res.status(201).json({ message: "Group created successfully", group });
  } catch (error) {
    await client.query("ROLLBACK");
    logger.error("Error creating group", error);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};

// Get all available groups
export const getAllGroups = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM groups ORDER BY created_at DESC",
    );
    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Error fetching groups", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Join a group
export const joinGroup = async (req, res) => {
  const userId = req.user.id;
  const { groupId } = req.params;

  try {
    await pool.query(
      "INSERT INTO group_members (group_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [groupId, userId],
    );
    res.status(200).json({ message: "Joined group successfully" });
  } catch (error) {
    logger.error("Error joining group", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all groups that the user is a member of
export const getMyGroups = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT g.* FROM groups g
       INNER JOIN group_members gm ON g.id = gm.group_id
       WHERE gm.user_id = $1`,
      [userId],
    );
    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Error fetching user's groups", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all members of a specific group
export const getGroupMembers = async (req, res) => {
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.email
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = $1`,
      [groupId],
    );

    res.status(200).json(result.rows);
  } catch (error) {
    logger.error("Error fetching group members", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Allow group creator to remove (kick) a member
export const removeMemberFromGroup = async (req, res) => {
  const { groupId, memberId } = req.params;
  const userId = req.user.id;

  try {
    const group = await pool.query(
      "SELECT created_by FROM groups WHERE id = $1",
      [groupId],
    );

    if (group.rows.length === 0) {
      return res.status(404).json({ message: "Group not found" });
    }

    if (group.rows[0].created_by !== userId) {
      return res
        .status(403)
        .json({ message: "You are not authorized to remove members" });
    }

    const result = await pool.query(
      "DELETE FROM group_members WHERE group_id = $1 AND user_id = $2 RETURNING *",
      [groupId, memberId],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Member not found in group" });
    }

    res.status(200).json({ message: "Member removed successfully" });
  } catch (error) {
    logger.error("Error removing member", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Allow a user to leave a group
export const leaveGroup = async (req, res) => {
  const userId = req.user.id;
  const { groupId } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM group_members WHERE group_id = $1 AND user_id = $2 RETURNING *",
      [groupId, userId],
    );

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "You are not a member of this group" });
    }

    res.status(200).json({ message: "You have left the group successfully" });
  } catch (error) {
    logger.error("Error leaving group", error);
    res.status(500).json({ message: "Server error" });
  }
};

// --- ENCRYPTED & NOTIFIED MESSAGE FUNCTIONS ---

// Get messages for a specific group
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
         u.username,
         u.email
       FROM messages m 
       JOIN users u ON m.sender_id = u.id 
       WHERE m.group_id = $1 
       ORDER BY m.created_at ASC`,
      [groupId],
    );

    // Decrypt messages before sending to frontend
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

// Send a message to a group
export const sendGroupMessage = async (req, res) => {
  const { groupId } = req.params;
  const { content } = req.body;
  const senderId = req.user.id;

  try {
    // 1. Check membership first
    const memberCheck = await pool.query(
      "SELECT * FROM group_members WHERE group_id = $1 AND user_id = $2",
      [groupId, senderId],
    );

    if (memberCheck.rows.length === 0) {
      return res
        .status(403)
        .json({ message: "You must join the group to send messages." });
    }

    // 2. Encrypt content
    const encryptedContent = encrypt(content);

    // 3. Insert into DB
    const result = await pool.query(
      `INSERT INTO messages (group_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING
         id,
         sender_id,
         receiver_id,
         group_id,
         content,
         to_char(created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS created_at`,
      [groupId, senderId, encryptedContent],
    );

    // 4. Decrypt for response so sender sees it immediately
    const sentMessage = serializeMessage({
      ...result.rows[0],
      content: decrypt(result.rows[0].content),
    });

    res.status(201).json(sentMessage);

    // Notification delivery is optional. Skip it on schemas that do not store push tokens.
    try {
      if (!(await hasUsersPushTokenColumn())) {
        return;
      }

      const [groupRes, senderRes, membersRes] = await Promise.all([
        pool.query("SELECT name FROM groups WHERE id = $1", [groupId]),
        pool.query("SELECT username FROM users WHERE id = $1", [senderId]),
        pool.query(
          `SELECT u.push_token FROM group_members gm
           JOIN users u ON gm.user_id = u.id
           WHERE gm.group_id = $1 AND gm.user_id != $2`,
          [groupId, senderId],
        ),
      ]);

      const groupName = groupRes.rows[0]?.name || "Group";
      const senderName = senderRes.rows[0]?.username || "Someone";
      const tokens = membersRes.rows
        .map((row) => row.push_token)
        .filter(Boolean);

      if (tokens.length > 0) {
        await sendPushNotification(
          tokens,
          groupName,
          `${senderName}: ${content}`,
          {
            type: "group",
            groupId,
          },
        );
      }
    } catch (notificationError) {
      logger.error("Group message notification skipped", notificationError);
    }
  } catch (error) {
    logger.error("Error sending group message", error);
    if (!res.headersSent) res.status(500).json({ message: "Server error" });
  }
};
