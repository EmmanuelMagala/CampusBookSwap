import { Stack } from "expo-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "../src/utils/queryClient";
import { AuthProvider } from "../src/context/AuthContext";
import SuspendedOverlay from "../components/SuspendedOverlay";

import "./globals.css";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Stack screenOptions={{ headerShown: false }}>
            {/* Auth */}
            <Stack.Screen name="index" />
            <Stack.Screen name="auth/login" />
            <Stack.Screen name="auth/signup" />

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

          {/* 🔴 GLOBAL SUSPENSION MESSAGE */}
          <SuspendedOverlay />
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
