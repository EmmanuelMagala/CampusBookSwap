// app/books/AddBook.jsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useUploadBook } from "@/src/hooks/books/useBooks";

export default function AddBook() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  // ✅ UPDATED: Variable name matches database column
  const [publication_year, setPublicationYear] = useState("");

  const upload = useUploadBook();

  // Pick image (Camera or Gallery)
  const pickImage = async (mode) => {
    try {
      let result;

      const options = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.6,
      };

      if (mode === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted)
          return Alert.alert("Permission Required", "Camera access is needed.");

        result = await ImagePicker.launchCameraAsync(options);
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted)
          return Alert.alert(
            "Permission Required",
            "Gallery access is needed."
          );

        result = await ImagePicker.launchImageLibraryAsync(options);
      }

      if (!result.canceled && result.assets?.length > 0) {
        setImage(result.assets[0]);
      }
    } catch (error) {
      console.log("Image Picking Error:", error);
      Alert.alert("Error", "Could not pick image.");
    }
  };

  const handlePickSource = () => {
    Alert.alert("Add Photo", "Select source", [
      { text: "Camera", onPress: () => pickImage("camera") },
      { text: "Gallery", onPress: () => pickImage("gallery") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const submit = () => {
    if (!title || !author || !price || !category || !condition) {
      return Alert.alert("Missing fields", "Fill all required fields");
    }

    if (!image) return Alert.alert("No image", "Add a book image");

    const formData = new FormData();

    formData.append("title", title);
    formData.append("author", author);
    // ✅ UPDATED: Key and Variable match publication_year
    formData.append("publication_year", publication_year);
    formData.append("price", price);
    formData.append("category", category);
    formData.append("condition", condition);
    formData.append("description", description || "");

    const uri = image.uri;
    const fileName = uri.split("/").pop() || "photo.jpg";

    const extMatch = /\.(\w+)$/.exec(fileName);
    const ext = extMatch ? extMatch[1] : "jpg";
    const type = `image/${ext === "jpg" ? "jpeg" : ext}`;

    formData.append("image", {
      uri,
      name: fileName,
      type,
    });

    upload.mutate(formData, {
      onSuccess: () => {
        Alert.alert("Success", "Book uploaded");

        setTitle("");
        setAuthor("");
        setPublicationYear(""); // ✅ Reset correctly
        setPrice("");
        setDescription("");
        setImage(null);
        setCategory("");
        setCondition("");

        router.push("/(tabs)/myBooks");
      },
      onError: (err) => {
        console.log("Upload Error", err);
        Alert.alert("Upload failed", "Please try again.");
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* ⭐ Back Button Header */}
      <View className="flex-row items-center p-4 border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>

        <Text className="ml-4 text-lg font-semibold text-black">
          Add a New Book
        </Text>
      </View>

      {/* ⭐ Scroll + Keyboard Handling */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={10}
      >
        <ScrollView className="px-4 mt-4" showsVerticalScrollIndicator={false}>
          {/* Title */}
          <Text className="mb-2 text-base font-semibold">Title</Text>
          <TextInput
            className="p-3 mb-4 bg-gray-100 rounded-xl"
            value={title}
            onChangeText={setTitle}
            placeholder="Book Title"
          />

          {/* Author */}
          <Text className="mb-2 text-base font-semibold">Author</Text>
          <TextInput
            className="p-3 mb-4 bg-gray-100 rounded-xl"
            value={author}
            onChangeText={setAuthor}
            placeholder="Author"
          />

          {/* ✅ Publication Year (UPDATED) */}
          <Text className="mb-2 text-base font-semibold">Publication Year</Text>
          <TextInput
            className="p-3 mb-4 bg-gray-100 rounded-xl"
            value={publication_year}
            onChangeText={setPublicationYear}
            keyboardType="numeric"
            placeholder="e.g. 2001"
          />

          {/* Category & Condition */}
          <View className="flex-row mb-4">
            <View className="flex-1 mr-2">
              <Text className="mb-2 font-semibold">Category</Text>
              <TextInput
                className="p-3 bg-gray-100 rounded-xl"
                value={category}
                onChangeText={setCategory}
                placeholder="e.g. Novel"
              />
            </View>

            <View className="flex-1 ml-2">
              <Text className="mb-2 font-semibold">Condition</Text>
              <TextInput
                className="p-3 bg-gray-100 rounded-xl"
                value={condition}
                onChangeText={setCondition}
                placeholder="e.g. New"
              />
            </View>
          </View>

          {/* Price */}
          <Text className="mb-2 text-base font-semibold">Price</Text>
          <TextInput
            className="p-3 mb-4 bg-gray-100 rounded-xl"
            keyboardType="numeric"
            value={price}
            onChangeText={setPrice}
            placeholder="USD"
          />

          {/* Image Picker */}
          <Text className="mb-2 text-base font-semibold">Image</Text>
          <TouchableOpacity
            className="flex-row items-center justify-center p-4 bg-gray-200 rounded-xl"
            onPress={handlePickSource}
          >
            <Ionicons name="image-outline" size={22} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-700">
              {image ? "Change Photo (Crop)" : "Add Photo (Crop)"}
            </Text>
          </TouchableOpacity>

          {image && (
            <View className="mt-4">
              <Image
                source={{ uri: image.uri }}
                className="w-full h-64 border border-gray-200 rounded-xl"
                resizeMode="contain"
              />
            </View>
          )}

          {/* Description */}
          <Text className="mt-4 mb-2 font-semibold">Description</Text>
          <TextInput
            className="p-3 bg-gray-100 rounded-xl"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholder="Description"
            style={{ textAlignVertical: "top" }}
          />

          {/* Submit */}
          <TouchableOpacity
            onPress={submit}
            disabled={upload.isLoading}
            className={`items-center py-4 mt-6 mb-20 rounded-xl ${
              upload.isLoading ? "bg-amber-200" : "bg-amber-400"
            }`}
          >
            <Text className="text-lg font-bold text-white">
              {upload.isLoading ? "Uploading..." : "Submit"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
