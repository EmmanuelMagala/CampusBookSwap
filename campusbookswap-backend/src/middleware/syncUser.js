import { getAuth } from "@clerk/express";
import { fetchAndSyncClerkUser } from "../services/clerkUserSync.service.js";
import { logger } from "../utils/logger.js";

export const syncUser = async (req, res, next) => {
  try {
    const { userId, sessionClaims } = getAuth(req);
    if (!userId) return next();

    await fetchAndSyncClerkUser({
      clerkUserId: userId,
      sessionClaims,
      source: "syncUser",
    });

    next();
  } catch (err) {
    logger.error("syncUser error", err);
    next(); // never block the request
  }
};
