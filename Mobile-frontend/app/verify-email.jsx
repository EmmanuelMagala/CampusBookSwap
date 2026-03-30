import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useSignUp } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const email = typeof params.email === "string" ? params.email : "your email";

  const [verificationCode, setVerificationCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const { isLoaded, setActive, signUp } = useSignUp();

  const handleVerify = async () => {
    if (!verificationCode.trim()) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }

    if (!isLoaded) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    setIsVerifying(true);

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });

      if (result.status === "complete" && result.createdSessionId) {
        await setActive({ session: result.createdSessionId });
        router.replace("/(tabs)/home");
        return;
      }

      setErrorMessage(
        "Email verification could not be completed. Please try again.",
      );
    } catch (err) {
      setErrorMessage(
        err?.errors?.[0]?.longMessage ||
          err?.errors?.[0]?.message ||
          "Invalid code. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (!isLoaded) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    setIsResending(true);

    try {
      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });
      setSuccessMessage("Code resent successfully.");
    } catch (err) {
      setErrorMessage(
        err?.errors?.[0]?.longMessage ||
          err?.errors?.[0]?.message ||
          "Could not resend the code. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <KeyboardAwareScrollView
      className="flex-1 px-6 bg-white"
      extraHeight={120}
      enableOnAndroid
      keyboardShouldPersistTaps="handled"
    >
      <View className="pb-6 pt-14">
        <Pressable onPress={() => router.back()}>
          <Text className="text-base font-medium text-primary">← Back</Text>
        </Pressable>
      </View>

      <View className="items-center mb-10">
        <FontAwesome6 name="book-open" size={72} color="#FFB730" />
        <Text className="mt-2 text-3xl font-bold text-primary">
          Verify Email
        </Text>
        <Text className="mt-3 text-base text-center text-gray-600">
          We sent a verification code to {email}
        </Text>
      </View>

      <View>
        <View className="mb-6">
          <Text className="mb-2 text-lg font-medium text-gray-800">
            Verification Code
          </Text>
          <TextInput
            placeholder="Enter 6-digit code"
            value={verificationCode}
            onChangeText={(text) => {
              setErrorMessage("");
              setSuccessMessage("");
              setVerificationCode(text.replace(/\D/g, "").slice(0, 6));
            }}
            keyboardType="number-pad"
            maxLength={6}
            textAlign="center"
            className="px-4 py-4 text-2xl tracking-[0.35em] border border-gray-300 rounded-xl"
          />
        </View>

        <Pressable
          onPress={handleVerify}
          disabled={!isLoaded || isVerifying || isResending}
          className={`items-center py-4 mb-5 shadow-md rounded-xl ${
            !isLoaded || isVerifying || isResending
              ? "bg-gray-400"
              : "bg-primary"
          }`}
        >
          {isVerifying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-lg font-semibold tracking-wide text-white">
              VERIFY EMAIL
            </Text>
          )}
        </Pressable>

        {errorMessage ? (
          <Text className="mb-4 text-sm text-center text-red-600">
            {errorMessage}
          </Text>
        ) : null}

        {successMessage ? (
          <Text className="mb-4 text-sm text-center text-green-600">
            {successMessage}
          </Text>
        ) : null}

        <Pressable
          onPress={handleResend}
          disabled={!isLoaded || isResending || isVerifying}
        >
          <Text className="text-base font-semibold text-center text-primary">
            {isResending ? "Resending..." : "Resend code"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAwareScrollView>
  );
}
