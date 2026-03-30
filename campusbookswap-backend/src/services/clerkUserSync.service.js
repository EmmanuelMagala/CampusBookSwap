import { clerkClient } from "@clerk/express";
import { pool } from "../config/db.js";

const DEFAULT_ROLE = "user";
const MAX_USERNAME_LENGTH = 50;

const sanitizeUsername = (value) => {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "_")
    .replace(/^[._-]+|[._-]+$/g, "")
    .slice(0, MAX_USERNAME_LENGTH);
};

const getTrimmedString = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const trimmedValue = value.trim();

  return trimmedValue || null;
};

const getEmailAddresses = (clerkUser) => {
  if (Array.isArray(clerkUser?.emailAddresses)) {
    return clerkUser.emailAddresses;
  }

  if (Array.isArray(clerkUser?.email_addresses)) {
    return clerkUser.email_addresses;
  }

  return [];
};

const getPrimaryEmailAddressId = (clerkUser) =>
  clerkUser?.primaryEmailAddressId ??
  clerkUser?.primary_email_address_id ??
  null;

const resolvePrimaryEmail = (clerkUser, sessionClaims) => {
  const claimEmail = getTrimmedString(sessionClaims?.email);

  if (claimEmail) {
    return claimEmail.toLowerCase();
  }

  const primaryEmailAddressId = getPrimaryEmailAddressId(clerkUser);
  const emailAddresses = getEmailAddresses(clerkUser);
  const primaryEmailAddress = emailAddresses.find(
    (emailAddress) => emailAddress?.id === primaryEmailAddressId,
  );
  const fallbackEmailAddress = emailAddresses[0];
  const resolvedEmail =
    primaryEmailAddress?.emailAddress ??
    primaryEmailAddress?.email_address ??
    fallbackEmailAddress?.emailAddress ??
    fallbackEmailAddress?.email_address ??
    null;

  return getTrimmedString(resolvedEmail)?.toLowerCase() ?? null;
};

const resolveRole = (clerkUser) => {
  const metadataRole =
    clerkUser?.publicMetadata?.role ?? clerkUser?.public_metadata?.role;
  const normalizedRole = getTrimmedString(metadataRole);

  return normalizedRole ? normalizedRole.toLowerCase() : DEFAULT_ROLE;
};

const buildUsernameCandidate = (base, suffix, maxBaseLength) => {
  const trimmedBase =
    (base || "user").slice(0, Math.max(maxBaseLength, 1)) || "user";

  return `${trimmedBase}_${suffix}`;
};

const resolveUsername = (clerkUser, email, userId, sessionClaims) => {
  const preferredUsername = sanitizeUsername(
    clerkUser?.username ?? sessionClaims?.username,
  );

  if (preferredUsername) {
    return preferredUsername;
  }

  const emailLocalPart = sanitizeUsername(email?.split("@")[0]);
  const fallbackBase = emailLocalPart || "user";
  const suffix = userId.slice(-8).toLowerCase();
  const maxBaseLength = MAX_USERNAME_LENGTH - suffix.length - 1;

  return buildUsernameCandidate(fallbackBase, suffix, maxBaseLength);
};

const ensureUniqueUsername = async (username, email, userId) => {
  const normalizedUserId = userId.replace(/[^a-z0-9]/gi, "").toLowerCase();
  const emailBase = sanitizeUsername(email?.split("@")[0]) || "user";
  const preferredBase = sanitizeUsername(username) || emailBase;
  const suffixes = [
    normalizedUserId.slice(-8),
    normalizedUserId.slice(-12),
    normalizedUserId.slice(-16),
  ].filter(Boolean);

  const candidates = [preferredBase];

  for (const suffix of suffixes) {
    const maxBaseLength = MAX_USERNAME_LENGTH - suffix.length - 1;
    candidates.push(
      buildUsernameCandidate(preferredBase, suffix, maxBaseLength),
    );

    if (emailBase !== preferredBase) {
      candidates.push(buildUsernameCandidate(emailBase, suffix, maxBaseLength));
    }
  }

  for (const candidate of candidates) {
    const result = await pool.query(
      "SELECT 1 FROM users WHERE username = $1 LIMIT 1",
      [candidate],
    );

    if (result.rows.length === 0) {
      return candidate;
    }
  }

  const fallbackSuffix = normalizedUserId.slice(-20) || "account";

  return buildUsernameCandidate(
    "user",
    fallbackSuffix,
    MAX_USERNAME_LENGTH - fallbackSuffix.length - 1,
  );
};

const getAvatarUrl = (clerkUser) =>
  getTrimmedString(clerkUser?.imageUrl ?? clerkUser?.image_url);

export const syncClerkUserRecord = async ({
  clerkUser,
  sessionClaims,
  source = "unknown",
}) => {
  const clerkUserId = getTrimmedString(clerkUser?.id);

  if (!clerkUserId) {
    throw new Error(`syncClerkUserRecord(${source}): Clerk user id is missing`);
  }

  const email = resolvePrimaryEmail(clerkUser, sessionClaims);

  if (!email) {
    throw new Error(
      `syncClerkUserRecord(${source}): Clerk user ${clerkUserId} has no email`,
    );
  }

  const existing = await pool.query(
    "SELECT id FROM users WHERE clerk_user_id = $1 LIMIT 1",
    [clerkUserId],
  );

  const role = resolveRole(clerkUser);

  if (existing.rows.length === 0) {
    const username = await ensureUniqueUsername(
      resolveUsername(clerkUser, email, clerkUserId, sessionClaims),
      email,
      clerkUserId,
    );

    const avatarUrl = getAvatarUrl(clerkUser);
    const insertResult = await pool.query(
      `INSERT INTO users
        (clerk_user_id, email, username, avatar_url, role, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (clerk_user_id) DO UPDATE SET
         email      = EXCLUDED.email,
         username   = EXCLUDED.username,
         avatar_url = COALESCE(EXCLUDED.avatar_url, users.avatar_url),
         role       = EXCLUDED.role
       RETURNING id, clerk_user_id, email, username, role, is_active`,
      [clerkUserId, email, username, avatarUrl, role],
    );

    return {
      action: "inserted",
      user: insertResult.rows[0],
    };
  }

  const updateResult = await pool.query(
    `UPDATE users
     SET role  = $1,
         email = $2
     WHERE clerk_user_id = $3
     RETURNING id, clerk_user_id, email, username, role, is_active`,
    [role, email, clerkUserId],
  );

  return {
    action: "updated",
    user: updateResult.rows[0],
  };
};

export const fetchAndSyncClerkUser = async ({
  clerkUserId,
  sessionClaims,
  source = "unknown",
}) => {
  const normalizedClerkUserId = getTrimmedString(clerkUserId);

  if (!normalizedClerkUserId) {
    throw new Error(
      `fetchAndSyncClerkUser(${source}): clerkUserId is required`,
    );
  }

  const clerkUser = await clerkClient.users.getUser(normalizedClerkUserId);

  return syncClerkUserRecord({
    clerkUser,
    sessionClaims,
    source,
  });
};
