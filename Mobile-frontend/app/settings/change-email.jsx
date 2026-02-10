import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import axiosInstance from "../../src/utils/axiosInstance";

const ChangeEmail = () => {
  const router = useRouter();
  const [newEmail, setNewEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdateEmail = async () => {
    if (!newEmail) return Alert.alert("Error", "Enter a valid email");
    setLoading(true);
    try {
      await axiosInstance.put("/api/settings/email", { new_email: newEmail });
      Alert.alert("Success", "Email updated", [{ text: "OK", onPress: () => router.back() }]);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 p-6 justify-center bg-white">
      <Text className="text-2xl font-bold mb-8 text-center text-gray-900">
        Update Email Address
      </Text>

      <TextInput
        placeholder="name@example.com"
        placeholderTextColor="#999"
        value={newEmail}
        onChangeText={setNewEmail}
        className="p-4 rounded-xl mb-6 text-base bg-gray-100 text-black"
        autoCapitalize="none"
      />

      <Pressable 
        onPress={handleUpdateEmail} 
        className="bg-green-500 p-4 rounded-xl items-center shadow-sm"
      >
        {loading ? (
          <ActivityIndicator color="white" /> 
        ) : (
          <Text className="text-white font-bold text-lg">Update Email</Text>
        )}
      </Pressable>
    </View>
  );
};

export default ChangeEmail;