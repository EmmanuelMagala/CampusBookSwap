const isDev = process.env.NODE_ENV !== "production";

export const logger = {
  info: (message) => {
    if (isDev) console.log(`[INFO] ${message}`);
  },
  error: (message, err) => {
    if (isDev) {
      console.error(`[ERROR] ${message}`, err?.message ?? "");
    } else {
      console.error(`[ERROR] ${message}`);
    }
  },
  warn: (message) => {
    if (isDev) console.warn(`[WARN] ${message}`);
  },
};
