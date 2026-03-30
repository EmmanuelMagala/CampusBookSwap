import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { useOAuth, useSignIn } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { Eye, EyeOff } from "lucide-react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

WebBrowser.maybeCompleteAuthSession();

const OAUTH_CANCELLED_TYPES = new Set(["cancel", "dismiss"]);

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "apple" | null>(
    null,
  );
  const { isLoaded, setActive, signIn } = useSignIn();
  const { startOAuthFlow: startGoogleOAuth } = useOAuth({
    strategy: "oauth_google",
  });
  const { startOAuthFlow: startAppleOAuth } = useOAuth({
    strategy: "oauth_apple",
  });

  const isEmailBusy = !isLoaded || isPending || oauthLoading !== null;
  const areOAuthButtonsDisabled =
    !isLoaded || isPending || oauthLoading !== null;

  const handleLogin = async () => {
    setErrorMessage("");

    if (!email || !password) {
      setErrorMessage("Please fill in all fields");
      return;
    }

    if (!isLoaded) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setIsPending(true);

    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status !== "complete" || !result.createdSessionId) {
        setErrorMessage("Login could not be completed. Please try again.");
        return;
      }

      await setActive({ session: result.createdSessionId });
      router.replace("/(tabs)/home");
    } catch (err: any) {
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        err?.message ||
        "Login failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsPending(false);
    }
  };

  const handleOAuthLogin = async (provider: "google" | "apple") => {
    setErrorMessage("");
    setOauthLoading(provider);

    try {
      const startOAuthFlow =
        provider === "google" ? startGoogleOAuth : startAppleOAuth;
      const providerLabel = provider === "google" ? "Google" : "Apple";

      const {
        authSessionResult,
        createdSessionId,
        setActive: activateOAuthSession,
        signUp,
      } = await startOAuthFlow();
      const authSessionType = authSessionResult?.type;

      if (authSessionType && OAUTH_CANCELLED_TYPES.has(authSessionType)) {
        setErrorMessage(`${providerLabel} sign in was cancelled.`);
        return;
      }

      if (authSessionType && authSessionType !== "success") {
        const authSessionErrorCode =
          authSessionResult && "errorCode" in authSessionResult
            ? authSessionResult.errorCode
            : null;
        const authSessionMessage =
          typeof authSessionErrorCode === "string" && authSessionErrorCode
            ? authSessionErrorCode
            : `${providerLabel} sign in could not be completed. Please try again.`;

        setErrorMessage(authSessionMessage);
        return;
      }

      if (createdSessionId && activateOAuthSession) {
        await activateOAuthSession({ session: createdSessionId });
        router.replace("/(tabs)/home");
        return;
      }

      if (signUp?.status === "missing_requirements") {
        router.push({
          pathname: "/auth/oauth-continue",
          params: { provider },
        } as never);
        return;
      }

      setErrorMessage(
        `${providerLabel} sign in could not be completed. Please try again.`,
      );
    } catch (err: any) {
      console.error(`${provider} OAuth error:`, err);
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        `${provider === "google" ? "Google" : "Apple"} login failed. Please try again.`;
      setErrorMessage(msg);
    } finally {
      setOauthLoading(null);
    }
  };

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
          {/* Email */}
          <View className="mb-5">
            <Text className="mb-2 font-medium text-gray-700">Email</Text>
            <TextInput
              className={`px-4 py-3 text-base bg-white border rounded-xl ${
                errorMessage ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter your email"
              value={email}
              onChangeText={(text) => handleInputChange(setEmail, text)}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Password */}
          <View className="mb-5">
            <Text className="mb-2 font-medium text-gray-700">Password</Text>
            <View className="relative">
              <TextInput
                className={`px-4 py-3 pr-12 text-base bg-white border rounded-xl ${
                  errorMessage ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => handleInputChange(setPassword, text)}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <Pressable
                className="absolute right-4 top-3"
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <Eye size={22} /> : <EyeOff size={22} />}
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={handleLogin}
            disabled={isEmailBusy}
            className={`items-center py-4 mb-8 rounded-xl ${
              isEmailBusy ? "bg-gray-400" : "bg-primary"
            }`}
          >
            {isEmailBusy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-base font-semibold text-white">
                SIGN IN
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
            onPress={() => handleOAuthLogin("google")}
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
            onPress={() => handleOAuthLogin("apple")}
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
