import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useOAuth, useSignUp } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";
import { useRouter } from "expo-router";
import { Eye, EyeOff } from "lucide-react-native";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

WebBrowser.maybeCompleteAuthSession();

const OAUTH_CANCELLED_TYPES = new Set(["cancel", "dismiss"]);

export default function SignUpScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(null);
  const { isLoaded, signUp } = useSignUp();
  const { startOAuthFlow: startGoogleOAuth } = useOAuth({
    strategy: "oauth_google",
  });
  const { startOAuthFlow: startAppleOAuth } = useOAuth({
    strategy: "oauth_apple",
  });

  const isRegisterBusy = !isLoaded || isPending || oauthLoading !== null;
  const areOAuthButtonsDisabled =
    !isLoaded || isPending || oauthLoading !== null;

  const handleInputChange = (setter, value) => {
    setErrorMessage("");
    setter(value);
  };

  const handleSignUp = async () => {
    if (!username || !email || !password || !confirmPassword) {
      setErrorMessage("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      return;
    }

    if (!isLoaded) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setErrorMessage("");
    setIsPending(true);

    try {
      await signUp.create({
        username: username.trim(),
        emailAddress: email.trim(),
        password,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      router.push({
        pathname: "/verify-email",
        params: { email: email.trim() },
      });
    } catch (err) {
      setErrorMessage(
        err?.errors?.[0]?.longMessage ||
          err?.errors?.[0]?.message ||
          err?.message ||
          "Registration failed. Please try again.",
      );
    } finally {
      setIsPending(false);
    }
  };

  const handleOAuthSignUp = async (provider) => {
    setErrorMessage("");
    setOauthLoading(provider);

    try {
      const startOAuthFlow =
        provider === "google" ? startGoogleOAuth : startAppleOAuth;
      const providerLabel = provider === "google" ? "Google" : "Apple";

      const {
        authSessionResult,
        createdSessionId,
        setActive,
        signUp: oauthSignUp,
      } = await startOAuthFlow();

      if (OAUTH_CANCELLED_TYPES.has(authSessionResult?.type)) {
        setErrorMessage(`${providerLabel} sign up was cancelled.`);
        return;
      }

      if (authSessionResult?.type && authSessionResult.type !== "success") {
        setErrorMessage(
          authSessionResult.error?.message ||
            `${providerLabel} sign up could not be completed. Please try again.`,
        );
        return;
      }

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)/home");
        return;
      }

      if (oauthSignUp?.status === "missing_requirements") {
        router.push({
          pathname: "/auth/oauth-continue",
          params: { provider },
        });
        return;
      }

      setErrorMessage(
        `${providerLabel} sign up could not be completed. Please try again.`,
      );
    } catch (err) {
      console.error(`${provider} OAuth error:`, err);
      setErrorMessage(
        err?.errors?.[0]?.longMessage ||
          err?.errors?.[0]?.message ||
          `${provider === "google" ? "Google" : "Apple"} sign up failed. Please try again.`,
      );
    } finally {
      setOauthLoading(null);
    }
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
            onChangeText={(text) => handleInputChange(setUsername, text)}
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
            onChangeText={(text) => handleInputChange(setEmail, text)}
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
              onChangeText={(text) => handleInputChange(setPassword, text)}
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
              onChangeText={(text) =>
                handleInputChange(setConfirmPassword, text)
              }
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              className="px-4 py-3 pr-12 text-base border border-gray-300 rounded-xl"
            />
            <Pressable
              className="absolute right-4 top-3"
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <Eye size={22} /> : <EyeOff size={22} />}
            </Pressable>
          </View>
        </View>

        {/* Submit Button */}
        <Pressable
          onPress={handleSignUp}
          disabled={isRegisterBusy}
          className="items-center py-4 mb-6 shadow-md bg-primary rounded-xl"
        >
          {isRegisterBusy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-lg font-semibold tracking-wide text-white">
              CREATE ACCOUNT
            </Text>
          )}
        </Pressable>

        {errorMessage ? (
          <Text className="mb-6 text-sm text-center text-red-600">
            {errorMessage}
          </Text>
        ) : null}

        <View className="flex-row items-center mb-6">
          <View className="flex-1 h-px bg-gray-200" />
          <Text className="mx-4 text-sm text-gray-500">or</Text>
          <View className="flex-1 h-px bg-gray-200" />
        </View>

        <Pressable
          onPress={() => handleOAuthSignUp("google")}
          disabled={areOAuthButtonsDisabled}
          className={`flex-row items-center justify-center py-4 mb-4 bg-white border border-gray-300 rounded-xl ${
            areOAuthButtonsDisabled ? "opacity-70" : "opacity-100"
          }`}
        >
          {oauthLoading === "google" ? (
            <ActivityIndicator color="#FFB730" />
          ) : (
            <>
              <FontAwesome name="google" size={20} color="#111827" />
              <Text className="ml-3 text-base font-semibold text-gray-900">
                Continue with Google
              </Text>
            </>
          )}
        </Pressable>

        <Pressable
          onPress={() => handleOAuthSignUp("apple")}
          disabled={areOAuthButtonsDisabled}
          className={`flex-row items-center justify-center py-4 mb-8 bg-black rounded-xl ${
            areOAuthButtonsDisabled ? "opacity-70" : "opacity-100"
          }`}
        >
          {oauthLoading === "apple" ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <FontAwesome name="apple" size={22} color="#FFFFFF" />
              <Text className="ml-3 text-base font-semibold text-white">
                Continue with Apple
              </Text>
            </>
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
