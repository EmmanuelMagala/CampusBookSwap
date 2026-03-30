import { verifyWebhook } from "@clerk/express/webhooks";
import {
  fetchAndSyncClerkUser,
  syncClerkUserRecord,
} from "../services/clerkUserSync.service.js";
import { logger } from "../utils/logger.js";

const HANDLED_USER_EVENTS = new Set(["user.created", "user.updated"]);

export const handleClerkWebhook = async (req, res) => {
  if (!process.env.CLERK_WEBHOOK_SIGNING_SECRET) {
    logger.error("Clerk webhook rejected: CLERK_WEBHOOK_SIGNING_SECRET is missing");
    return res.status(500).json({
      message: "CLERK_WEBHOOK_SIGNING_SECRET is not configured",
    });
  }

  try {
    const event = await verifyWebhook(req);
    const clerkUserId = event.data?.id;

    if (!HANDLED_USER_EVENTS.has(event.type)) {
      return res.status(200).json({
        received: true,
        ignored: true,
        type: event.type,
      });
    }

    let syncResult;

    try {
      syncResult = await syncClerkUserRecord({
        clerkUser: event.data,
        source: `clerk_webhook:${event.type}`,
      });
    } catch (payloadSyncError) {
      logger.warn(
        `Clerk webhook payload sync fell back to Clerk API fetch for ${event.type}`,
      );

      syncResult = await fetchAndSyncClerkUser({
        clerkUserId,
        source: `clerk_webhook:${event.type}:fallback_fetch`,
      });
    }

    logger.info(
      `Clerk webhook synced user for ${event.type} with action ${syncResult.action}`,
    );

    return res.status(200).json({
      received: true,
      type: event.type,
      action: syncResult.action,
    });
  } catch (error) {
    logger.error("Clerk webhook processing failed", error);

    return res.status(400).json({
      message: "Failed to process Clerk webhook",
    });
  }
};
