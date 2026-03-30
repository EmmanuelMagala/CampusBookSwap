import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useSignUp } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const TEXT_FIELD_CONFIG = {
  username: {
    label: "Username",
    placeholder: "Choose a username",
    autoCapitalize: "none",
  },
  first_name: {
    label: "First Name",
    placeholder: "Enter your first name",
    autoCapitalize: "words",
  },
  last_name: {
    label: "Last Name",
    placeholder: "Enter your last name",
    autoCapitalize: "words",
  },
};

function formatFieldName(field) {
  return field
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function OAuthContinueScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const provider =
    typeof params.provider === "string" ? params.provider : "OAuth";
  const providerLabel =
    provider === "google" ? "Google" : provider === "apple" ? "Apple" : "OAuth";

  const { isLoaded, setActive, signUp } = useSignUp();
  const [fieldValues, setFieldValues] = useState({
    username: "",
    first_name: "",
    last_name: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const missingFields = signUp?.missingFields || [];
  const supportedFields = useMemo(
    () => missingFields.filter((field) => field in TEXT_FIELD_CONFIG),
    [missingFields],
  );
  const unsupportedFields = useMemo(
    () => missingFields.filter((field) => !(field in TEXT_FIELD_CONFIG)),
    [missingFields],
  );

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    if (signUp?.status === "complete" && signUp.createdSessionId) {
      setActive({ session: signUp.createdSessionId }).then(() => {
        router.replace("/(tabs)/home");
      });
    }
  }, [isLoaded, router, setActive, signUp]);

  const handleFieldChange = (field, value) => {
    setErrorMessage("");
    setFieldValues((current) => ({ ...current, [field]: value }));
  };

  const handleContinue = async () => {
    if (!isLoaded) {
      setErrorMessage("Authentication is still loading. Please try again.");
      return;
    }

    if (signUp?.status !== "missing_requirements") {
      setErrorMessage(
        "This sign-up step is no longer active. Please try again.",
      );
      return;
    }

    if (unsupportedFields.length > 0) {
      setErrorMessage(
        `This sign-up requires unsupported fields: ${unsupportedFields.join(", ")}.`,
      );
      return;
    }

    const payload = {};

    for (const field of supportedFields) {
      const value = fieldValues[field]?.trim();
      if (!value) {
        setErrorMessage(
          `Please enter your ${formatFieldName(field).toLowerCase()}.`,
        );
        return;
      }
      payload[field] = value;
    }

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const result = await signUp.update(payload);

      if (result.status === "complete" && result.createdSessionId) {
        await setActive({ session: result.createdSessionId });
        router.replace("/(tabs)/home");
        return;
      }

      if (result.status === "missing_requirements") {
        setErrorMessage("Please complete the remaining required details.");
        return;
      }

      setErrorMessage("Sign up could not be completed. Please try again.");
    } catch (err) {
      setErrorMessage(
        err?.errors?.[0]?.longMessage ||
          err?.errors?.[0]?.message ||
          "Could not finish sign up. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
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
          Finish Sign Up
        </Text>
        <Text className="mt-3 text-base text-center text-gray-600">
          {providerLabel} worked, but we still need a few details to create your
          account.
        </Text>
      </View>

      <View>
        {!isLoaded ? (
          <Text className="mb-5 text-sm text-center text-gray-600">
            Loading your sign-up session...
          </Text>
        ) : null}

        {missingFields.length === 0 ? (
          <Text className="mb-5 text-sm text-center text-red-600">
            No pending sign-up fields were found. Please start the social
            sign-up flow again.
          </Text>
        ) : null}

        {supportedFields.map((field) => {
          const config = TEXT_FIELD_CONFIG[field];

          return (
            <View key={field} className="mb-6">
              <Text className="mb-2 text-lg font-medium text-gray-800">
                {config.label}
              </Text>
              <TextInput
                placeholder={config.placeholder}
                value={fieldValues[field] || ""}
                onChangeText={(text) => handleFieldChange(field, text)}
                autoCapitalize={config.autoCapitalize}
                className="px-4 py-3 text-base border border-gray-300 rounded-xl"
              />
            </View>
          );
        })}

        {unsupportedFields.length > 0 ? (
          <Text className="mb-5 text-sm text-center text-red-600">
            Additional setup is required for:{" "}
            {unsupportedFields.map(formatFieldName).join(", ")}.
          </Text>
        ) : null}

        {errorMessage ? (
          <Text className="mb-5 text-sm text-center text-red-600">
            {errorMessage}
          </Text>
        ) : null}

        <Pressable
          onPress={handleContinue}
          disabled={
            !isLoaded ||
            isSubmitting ||
            missingFields.length === 0 ||
            unsupportedFields.length > 0
          }
          className={`items-center py-4 shadow-md rounded-xl ${
            !isLoaded ||
            isSubmitting ||
            missingFields.length === 0 ||
            unsupportedFields.length > 0
              ? "bg-gray-400"
              : "bg-primary"
          }`}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-lg font-semibold tracking-wide text-white">
              CONTINUE
            </Text>
          )}
        </Pressable>
      </View>
    </KeyboardAwareScrollView>
  );
}
