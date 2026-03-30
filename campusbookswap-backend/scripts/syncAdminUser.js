import { clerkClient } from "@clerk/express";
import dotenv from "dotenv";
import { syncClerkUserRecord } from "../src/services/clerkUserSync.service.js";

dotenv.config();

const ADMIN_EMAIL = "emmanuelmagala6+admin@gmail.com";

async function run() {
  try {
    const { data: users } = await clerkClient.users.getUserList({
      emailAddress: [ADMIN_EMAIL],
    });

    if (!users || users.length === 0) {
      console.error("No Clerk user found with email:", ADMIN_EMAIL);
      process.exit(1);
    }

    const clerkUser = users[0];
    const syncResult = await syncClerkUserRecord({
      clerkUser,
      source: "syncAdminUserScript",
    });

    console.log("Admin user synced successfully:");
    console.log("  action:", syncResult.action);
    console.log("  clerk_user_id:", syncResult.user?.clerk_user_id);
    console.log("  email:", syncResult.user?.email);
    console.log("  role:", syncResult.user?.role);
    process.exit(0);
  } catch (err) {
    console.error("Sync failed:", err);
    process.exit(1);
  }
}

run();
