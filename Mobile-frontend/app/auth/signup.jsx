import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useSignup } from "../../src/hooks/auth/useSignup";

export default function SignUpScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const signupMutation = useSignup();

  const handleSignUp = () => {
    if (!username || !email || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    signupMutation.mutate(
      { username, email, password },
      {
        onSuccess: () => {
          Alert.alert("Success", "Account created! Please sign in.");
          router.replace("/auth/login");
        },
        onError: (err) => {
          Alert.alert(
            "Signup Failed",
            err?.response?.data?.message || "Try again."
          );
        },
      }
    );
  };

  return (
    <KeyboardAwareScrollView
      className="flex-1 px-6 bg-white"
      extraHeight={150}
      enableOnAndroid
      keyboardShouldPersistTaps="handled"
    >
      {/* Back Button */}
      <View className="pb-6 pt-14">
        <Pressable onPress={() => router.back()}>
          <Text className="text-base font-medium text-primary">← Back</Text>
        </Pressable>
      </View>

      {/* Logo */}
      <View className="items-center mb-10">
        <FontAwesome6 name="book-open" size={72} color="#FFB730" />
        <Text className="mt-2 text-3xl font-bold text-primary">
          Create Account
        </Text>
        <Text className="mt-1 text-gray-600">Join CampusBookSwap today</Text>
      </View>

      {/* Form */}
      <View>
        {/* Username */}
        <View className="mb-6">
          <Text className="mb-2 text-lg font-medium text-gray-800">
            Username
          </Text>
          <TextInput
            placeholder="Enter your username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            className="px-4 py-3 text-base border border-gray-300 rounded-xl"
          />
        </View>

        {/* Email */}
        <View className="mb-6">
          <Text className="mb-2 text-lg font-medium text-gray-800">Email</Text>
          <TextInput
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            className="px-4 py-3 text-base border border-gray-300 rounded-xl"
          />
        </View>

        {/* Password */}
        <View className="mb-6">
          <Text className="mb-2 text-lg font-medium text-gray-800">
            Password
          </Text>
          <View className="relative">
            <TextInput
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              className="px-4 py-3 pr-12 text-base border border-gray-300 rounded-xl"
            />
            <Pressable
              className="absolute right-4 top-3"
              onPress={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <Eye size={22} /> : <EyeOff size={22} />}
            </Pressable>
          </View>
        </View>

        {/* Confirm Password */}
        <View className="mb-8">
          <Text className="mb-2 text-lg font-medium text-gray-800">
            Confirm Password
          </Text>
          <View className="relative">
            <TextInput
              placeholder="Confirm your password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              className="px-4 py-3 pr-12 text-base border border-gray-300 rounded-xl"
            />
            <Pressable
              className="absolute right-4 top-3"
              onPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              {showConfirmPassword ? (
                <Eye size={22} />
              ) : (
                <EyeOff size={22} />
              )}
            </Pressable>
          </View>
        </View>

        {/* Submit Button */}
        <Pressable
          onPress={handleSignUp}
          disabled={signupMutation.isPending}
          className="items-center py-4 mb-6 shadow-md bg-primary rounded-xl"
        >
          {signupMutation.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-lg font-semibold tracking-wide text-white">
              SIGN UP
            </Text>
          )}
        </Pressable>

        {/* Link */}
        <View className="flex-row justify-center">
          <Text className="text-base text-gray-600">
            Already have an account?{" "}
          </Text>
          <Pressable onPress={() => router.push("/auth/login")}>
            <Text className="text-base font-semibold text-primary">
              Sign In
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}
