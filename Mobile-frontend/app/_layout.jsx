import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { ClerkLoaded, ClerkProvider, useAuth } from "@clerk/clerk-expo";
import * as SecureStore from "expo-secure-store";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "../src/utils/queryClient";
import { setClerkTokenGetter } from "../src/utils/clerkToken";
import SuspendedOverlay from "../components/SuspendedOverlay";

import "./globals.css";

const tokenCache = {
  async getToken(key) {
    return SecureStore.getItemAsync(key);
  },
  async saveToken(key, value) {
    return SecureStore.setItemAsync(key, value);
  },
  async deleteToken(key) {
    return SecureStore.deleteItemAsync(key);
  },
};

function ClerkTokenBridge() {
  const { getToken } = useAuth();

  useEffect(() => {
    setClerkTokenGetter(getToken);

    return () => {
      setClerkTokenGetter(null);
    };
  }, [getToken]);

  return null;
}

export default function RootLayout() {
  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY}
      tokenCache={tokenCache}
    >
      <ClerkLoaded>
        <ClerkTokenBridge />
        <GestureHandlerRootView style={{ flex: 1 }}>
          <QueryClientProvider client={queryClient}>
            <Stack screenOptions={{ headerShown: false }}>
              {/* Auth */}
              <Stack.Screen name="index" />
              <Stack.Screen name="auth/login" />
              <Stack.Screen name="auth/signup" />
              <Stack.Screen name="auth/oauth-continue" />

              {/* Tabs */}
              <Stack.Screen
                name="(tabs)"
                options={{
                  gestureEnabled: false,
                  headerBackVisible: false,
                }}
              />

              {/* Books */}
              <Stack.Screen name="books/addBook" />
              <Stack.Screen name="books/editBook" />
              <Stack.Screen name="books/bookDetails" />

              {/* Cart */}
              <Stack.Screen name="cart/CartContainer" />
            </Stack>

            <SuspendedOverlay />
          </QueryClientProvider>
        </GestureHandlerRootView>
      </ClerkLoaded>
    </ClerkProvider>
  );
}
