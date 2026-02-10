// services/groupService.js
import pool from "../config/db.js";

export const createGroupService = async (userId, body) => {
  const { name, description } = body;

  const result = await pool.query(
    `INSERT INTO groups (name, description, created_by) 
     VALUES ($1, $2, $3) RETURNING *`,
    [name.trim(), description?.trim() || null, userId]
  );

  return {
    message: "Group created successfully",
    group: result.rows[0],
  };
};

export const getAllGroupsService = async () => {
  const result = await pool.query(
    `SELECT id, name, description, created_by, created_at 
     FROM groups ORDER BY created_at DESC`
  );
  return result.rows;
};

export const joinGroupService = async (userId, groupId) => {
  // Prevent joining non-existing group
  const check = await pool.query(`SELECT id FROM groups WHERE id = $1`, [
    groupId,
  ]);
  if (check.rows.length === 0)
    throw { status: 404, message: "Group not found" };

  await pool.query(
    `INSERT INTO group_members (group_id, user_id) 
     VALUES ($1, $2) 
     ON CONFLICT DO NOTHING`,
    [groupId, userId]
  );

  return { message: "Joined group successfully" };
};

export const getMyGroupsService = async (userId) => {
  const result = await pool.query(
    `SELECT g.* 
     FROM groups g
     INNER JOIN group_members gm ON g.id = gm.group_id
     WHERE gm.user_id = $1
     ORDER BY g.created_at DESC`,
    [userId]
  );

  return result.rows;
};

export const getGroupMembersService = async (groupId) => {
  const result = await pool.query(
    `SELECT u.id, u.username, u.email
     FROM group_members gm
     JOIN users u ON gm.user_id = u.id
     WHERE gm.group_id = $1`,
    [groupId]
  );
  return result.rows;
};

export const removeMemberService = async (requesterId, groupId, memberId) => {
  const group = await pool.query(
    `SELECT created_by FROM groups WHERE id = $1`,
    [groupId]
  );

  if (group.rows.length === 0)
    throw { status: 404, message: "Group not found" };

  if (group.rows[0].created_by !== requesterId)
    throw { status: 403, message: "Unauthorized: Not group creator" };

  const result = await pool.query(
    `DELETE FROM group_members 
     WHERE group_id = $1 AND user_id = $2 RETURNING *`,
    [groupId, memberId]
  );

  if (result.rowCount === 0)
    throw { status: 404, message: "Member not found in group" };

  return { message: "Member removed successfully" };
};

export const leaveGroupService = async (userId, groupId) => {
  const result = await pool.query(
    `DELETE FROM group_members 
     WHERE group_id = $1 AND user_id = $2 RETURNING *`,
    [groupId, userId]
  );

  if (result.rowCount === 0)
    throw { status: 404, message: "You are not a member of this group" };

  return { message: "You have left the group successfully" };
};
