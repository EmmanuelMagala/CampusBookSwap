// src/hooks/useAuthToken.js

import { useState, useEffect } from "react";
import * as SecureStore from "expo-secure-store";

export const useAuthToken = () => {
  const [token, setToken] = useState(null);
  const [isReady, setIsReady] = useState(false); // Flag to ensure token loading is complete

  useEffect(() => {
    const loadToken = async () => {
      try {
        const storedToken = await SecureStore.getItemAsync("token");
        setToken(storedToken);
      } catch (error) {
        console.error("Error loading auth token from SecureStore:", error);
      } finally {
        // ESSENTIAL: Set isReady to true whether a token was found or not.
        // This unblocks your API calls.
        setIsReady(true);
      }
    };
    loadToken();
  }, []);

  return { token, isReady };
};
