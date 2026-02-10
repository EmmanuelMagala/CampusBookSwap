import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useLogin } from "../../src/hooks/auth/useLogin";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // 1. Add state to hold the error message
  const [errorMessage, setErrorMessage] = useState("");

  const { mutate: loginUser, isPending } = useLogin();

  const handleLogin = () => {
    // Clear previous errors when attempting to login again
    setErrorMessage("");

    if (!email || !password) {
      // You can set this to local state instead of Alert if you prefer
      setErrorMessage("Please fill in all fields"); 
      return;
    }

    loginUser(
      { email, password },
      {
        onSuccess: () => {
          router.replace("/(tabs)/home");
        },
        onError: (err: any) => {
          // 2. Extract the specific message from the backend
          // If using Axios, the message is usually in err.response.data.message
          // If using Fetch, it might be in err.message depending on your hook setup
          const msg = err?.response?.data?.message || err?.message || "Login failed";
          
          setErrorMessage(msg);
          
          // Optional: Keep the alert if you want double notification
          // Alert.alert("Error", msg); 
        },
      }
    );
  };

  // Helper to clear error when user types
  const handleInputChange = (setter: any, value: string) => {
    setErrorMessage("");
    setter(value);
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      className="bg-white"
      enableOnAndroid
    >
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="flex-1 px-6 bg-white pt-14">
        <Pressable onPress={() => router.back()} className="mb-6">
          <Text className="text-lg font-medium text-primary">← Back</Text>
        </Pressable>

        <View className="items-center mb-10">
          <FontAwesome6 name="book-open" size={72} color="#FFB730" />
          <Text className="mt-4 text-3xl font-bold text-primary">
            Welcome Back!
          </Text>
          <Text className="mt-1 text-base text-center text-gray-600">
            Sign in to continue to CampusBookSwap
          </Text>
        </View>

        {/* FORM */}
        <View className="w-full">
          
          {/* 3. Display Error Message Block */}
          {errorMessage ? (
            <View className="p-3 mb-4 bg-red-100 border border-red-400 rounded-lg">
              <Text className="text-center text-red-700">{errorMessage}</Text>
            </View>
          ) : null}

          {/* Email */}
          <View className="mb-5">
            <Text className="mb-2 font-medium text-gray-700">Email</Text>
            <TextInput
              className={`px-4 py-3 text-base bg-white border rounded-xl ${
                errorMessage ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter your email"
              value={email}
              // Clear error when user starts typing again
              onChangeText={(text) => handleInputChange(setEmail, text)}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password */}
          <View className="mb-5">
            <Text className="mb-2 font-medium text-gray-700">Password</Text>
            <TextInput
              className={`px-4 py-3 text-base bg-white border rounded-xl ${
                errorMessage ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter your password"
              value={password}
              // Clear error when user starts typing again
              onChangeText={(text) => handleInputChange(setPassword, text)}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <Pressable className="self-end mb-6">
            <Text className="text-sm font-medium text-primary">
              Forgot Password?
            </Text>
          </Pressable>

          <Pressable
            onPress={handleLogin}
            disabled={isPending}
            className={`items-center py-4 mb-8 rounded-xl ${
               isPending ? "bg-gray-400" : "bg-primary"
            }`}
          >
            <Text className="text-base font-semibold text-white">
              {isPending ? "Signing In..." : "SIGN IN"}
            </Text>
          </Pressable>

          <View className="flex-row items-center justify-center">
            <Text className="text-base text-gray-600">
              Don&apos;t have an account?
            </Text>
            <Pressable onPress={() => router.push("/auth/signup")}>
              <Text className="ml-1 text-base font-semibold text-primary">
                Sign Up
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}