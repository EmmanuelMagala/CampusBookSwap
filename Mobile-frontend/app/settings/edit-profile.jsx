import React, { useState } from "react";
import { View, Text, TextInput, Pressable, Image, Alert, ActivityIndicator, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import axiosInstance from "../../src/utils/axiosInstance";

const EditProfile = () => {
  const router = useRouter();
  
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ UPDATED: Shows an alert to choose between Camera or Gallery
  const pickImage = async () => {
    Alert.alert(
      "Profile Photo",
      "Choose an option",
      [
        { text: "Camera", onPress: openCamera },
        { text: "Gallery", onPress: openGallery },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const openGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const openCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "You need to allow camera access to take a photo.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleUpdateProfile = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("bio", bio);

      if (image) {
        const filename = image.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image";

        formData.append("avatar", {
          uri: image,
          name: filename,
          type,
        });
      }

      await axiosInstance.put("/api/settings/profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      Alert.alert("Success", "Profile updated", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} 
      className="flex-1 p-6 bg-white"
    >
      <View className="items-center mb-8">
        <Pressable onPress={pickImage} className="relative">
          <Image
            source={
              image
                ? { uri: image }
                : require("../../assets/images/adaptive-icon.png")
            }
            className="w-32 h-32 rounded-full border-4 border-gray-200"
          />
          <View className="absolute bottom-0 right-0 bg-blue-500 p-2 rounded-full border-2 border-white">
            <Ionicons name="camera" size={20} color="white" />
          </View>
        </Pressable>
      </View>

      <Text className="mb-2 font-medium ml-1 text-gray-600">Username</Text>
      <TextInput
        className="p-4 rounded-xl mb-5 text-base bg-gray-100 text-gray-900"
        value={username}
        onChangeText={setUsername}
        placeholder="Username"
        placeholderTextColor="#999"
      />

      <Text className="mb-2 font-medium ml-1 text-gray-600">Bio</Text>
      <TextInput
        className="p-4 rounded-xl mb-8 h-28 text-base bg-gray-100 text-gray-900"
        multiline
        value={bio}
        onChangeText={setBio}
        textAlignVertical="top"
        placeholder="Write a short bio..."
        placeholderTextColor="#999"
      />

      <Pressable
        onPress={handleUpdateProfile}
        disabled={loading}
        className="bg-green-500 p-4 rounded-xl items-center shadow-sm"
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white font-bold text-lg">
            Save Changes
          </Text>
        )}
      </Pressable>
    </ScrollView>
  );
};

export default EditProfile;