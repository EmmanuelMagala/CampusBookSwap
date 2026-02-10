import { useEffect, useState } from "react";
// Import the custom instance we fixed earlier
// Adjust the path "../utils/" depending on where this file is located inside 'src'
import axiosInstance from "../utils/axiosInstance"; 
import { useTheme } from "../../context/ThemeContext";

export const usePreferences = () => {
  const { darkMode, toggleTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // ERROR HANDLING: wrapped in try/catch to prevent crashes
        // axiosInstance already knows the base URL (.../api) and has the token
        const res = await axiosInstance.get("/settings/preferences");

        setNotificationsEnabled(res.data.notifications);
        // Only toggle if the value actually exists to avoid undefined errors
        if (res.data.dark_mode !== undefined) {
            toggleTheme(res.data.dark_mode);
        }
      } catch (error) {
        console.error("Failed to load preferences:", error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const updatePreference = async (type, value) => {
    const payload = {};

    if (type === "notifications") {
      setNotificationsEnabled(value);
      payload.notifications = value;
    }

    if (type === "darkMode") {
      toggleTheme(value);
      payload.dark_mode = value;
    }

    try {
        // Uses the instance again - clean and simple
        await axiosInstance.put("/settings/preferences", payload);
    } catch (error) {
        console.error("Failed to update preference:", error);
        // Optional: Revert state if the API call fails
    }
  };

  return { darkMode, notificationsEnabled, loading, updatePreference };
};
