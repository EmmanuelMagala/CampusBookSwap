import React, { useState } from "react";
import { View, TextInput, Pressable, Alert, ActivityIndicator, Text, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import axiosInstance from "../../src/utils/axiosInstance";

// Input Component with fixed Light Mode styling
const PasswordInput = ({ placeholder, val, setVal }) => (
  <TextInput 
    secureTextEntry 
    placeholder={placeholder} 
    placeholderTextColor="#999"
    value={val} 
    onChangeText={setVal} 
    className="p-4 rounded-xl mb-4 text-base w-full bg-gray-100 text-black" 
  />
);

const ChangePassword = () => {
  const router = useRouter();
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || newPassword !== confirmPassword) {
      return Alert.alert("Error", "Invalid input or passwords do not match");
    }
    setLoading(true);
    try {
      await axiosInstance.put("/api/settings/password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      Alert.alert("Success", "Password updated", [{ text: "OK", onPress: () => router.back() }]);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <View className="flex-1 p-6 justify-center">
        <Text className="text-2xl font-bold mb-8 text-center text-gray-900">
          Change Password
        </Text>

        <PasswordInput placeholder="Current Password" val={currentPassword} setVal={setCurrentPassword} />
        <PasswordInput placeholder="New Password" val={newPassword} setVal={setNewPassword} />
        <PasswordInput placeholder="Confirm Password" val={confirmPassword} setVal={setConfirmPassword} />
        
        <Pressable 
          onPress={handleUpdatePassword} 
          className="bg-green-500 p-4 rounded-xl items-center mt-4 shadow-sm"
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Update Password</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ChangePassword;