import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";

import { useBookDetails, useUpdateBook } from "@/src/hooks/books/useBooks";

export default function EditMyBook() {
  const { id } = useLocalSearchParams();
  const bookId = Number(id);
  const router = useRouter();

  const { data, isLoading, isError } = useBookDetails(bookId);
  const details = data?.book ?? null;

  const updateMutation = useUpdateBook();

  // form state
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  // ✅ UPDATED: Variable name matches DB column exactly
  const [publication_year, setPublicationYear] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null); // { uri, ... } or null
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    if (details) {
      setTitle(details.title || "");
      setAuthor(details.author || "");
      setPrice(String(details.price ?? ""));
      setCategory(details.category || "");
      setCondition(details.condition || "");
      setDescription(details.description || "");
      setIsAvailable(details.is_available ?? true);

      // ✅ UPDATED: Reference database column correctly
      setPublicationYear(
        details.publication_year ? String(details.publication_year) : ""
      );

      setImage(details.image_url ? { uri: details.image_url } : null);
    }
  }, [details]);

  if (isLoading) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-white">
        <ActivityIndicator size="large" color="#FFB730" />
      </SafeAreaView>
    );
  }

  if (isError || !details) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-white">
        <Text className="text-gray-500">Book not found.</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-3">
          <Text className="text-orange-500">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const pickImage = async (mode) => {
    try {
      const options = {
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [2, 3],
        quality: 0.8,
      };

      if (mode === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) return Alert.alert("Camera permission is required");
        const res = await ImagePicker.launchCameraAsync(options);
        if (!res.canceled) setImage(res.assets[0]);
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) return Alert.alert("Gallery permission is required");
        const res = await ImagePicker.launchImageLibraryAsync(options);
        if (!res.canceled) setImage(res.assets[0]);
      }
    } catch (err) {
      console.error("Pick image error", err);
      Alert.alert("Error", "Could not pick image");
    }
  };

  const handleImageChoice = () => {
    Alert.alert("Choose image", "Select source", [
      { text: "Camera", onPress: () => pickImage("camera") },
      { text: "Gallery", onPress: () => pickImage("gallery") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleSubmit = () => {
    if (!title || !author || !price || !category || !condition) {
      return Alert.alert("Missing fields", "Please fill all required fields");
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("author", author);
    // ✅ UPDATED: Matches both state variable and DB key
    formData.append("publication_year", publication_year);
    formData.append("price", price);
    formData.append("category", category);
    formData.append("condition", condition);
    formData.append("description", description || "");
    formData.append("is_available", String(isAvailable));

    if (image && image.uri && image.uri.startsWith("file")) {
      const uri = image.uri;
      const name = uri.split("/").pop();
      const match = /\.(\w+)$/.exec(name);
      const ext = match ? match[1] : "jpg";
      const type = `image/${ext === "jpg" ? "jpeg" : ext}`;
      formData.append("image", {
        uri,
        name,
        type,
      });
    }

    updateMutation.mutate(
      { id: bookId, formData },
      {
        onSuccess: () => {
          Alert.alert("Updated", "Book updated successfully");
          router.replace(`/books/my/${bookId}`);
        },
        onError: () => {
          Alert.alert("Error", "Failed to update book");
        },
      }
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF8EF" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          <View className="flex-row items-center mb-4">
            <TouchableOpacity onPress={() => router.back()} className="p-2">
              <Ionicons name="arrow-back" size={22} color="#333" />
            </TouchableOpacity>
            <Text className="flex-1 text-lg font-bold text-center">
              Edit Book
            </Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Title */}
          <Text className="mb-2 font-semibold">Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            className="p-3 mb-4 bg-white border border-gray-200 rounded-xl"
          />

          {/* Author */}
          <Text className="mb-2 font-semibold">Author</Text>
          <TextInput
            value={author}
            onChangeText={setAuthor}
            placeholder="Author"
            className="p-3 mb-4 bg-white border border-gray-200 rounded-xl"
          />

          {/* ✅ Publication Year UPDATED */}
          <Text className="mb-2 font-semibold">Publication Year</Text>
          <TextInput
            value={publication_year}
            onChangeText={setPublicationYear}
            placeholder=" (e.g. 2019)"
            keyboardType="numeric"
            className="p-3 mb-4 bg-white border border-gray-200 rounded-xl"
          />

          {/* Category / Condition */}
          <View className="flex-row mb-4">
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text className="mb-2 font-semibold">Category</Text>
              <TextInput
                value={category}
                onChangeText={setCategory}
                placeholder="Category"
                className="p-3 bg-white border border-gray-200 rounded-xl"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text className="mb-2 font-semibold">Condition</Text>
              <TextInput
                value={condition}
                onChangeText={setCondition}
                placeholder="Condition"
                className="p-3 bg-white border border-gray-200 rounded-xl"
              />
            </View>
          </View>

          {/* Price */}
          <Text className="mb-2 font-semibold">Price</Text>
          <TextInput
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            className="p-3 mb-4 bg-white border border-gray-200 rounded-xl"
            placeholder="USD"
          />

          {/* Image Picker + Preview */}
          <Text className="mb-2 font-semibold">Image</Text>
          <TouchableOpacity
            onPress={handleImageChoice}
            className="items-center justify-center p-3 mb-3 bg-gray-200 rounded-xl"
          >
            <Text>{image ? "Change Photo (Crop)" : "Add/Change Photo"}</Text>
          </TouchableOpacity>

          {image && (
            <Image
              source={{ uri: image.uri }}
              style={{
                width: "100%",
                height: 300,
                borderRadius: 12,
                marginBottom: 12,
                resizeMode: "cover",
              }}
            />
          )}

          {/* Description */}
          <Text className="mb-2 font-semibold">Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholder="Description"
            className="p-3 mb-4 bg-white border border-gray-200 rounded-xl"
            style={{ textAlignVertical: "top" }}
          />

          {/* Availability toggle */}
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-base font-semibold">Available</Text>
            <TouchableOpacity
              onPress={() => setIsAvailable((v) => !v)}
              className="px-4 py-2 rounded-xl"
              style={{
                backgroundColor: isAvailable ? "#FFB730" : "#E5E7EB",
              }}
            >
              <Text style={{ color: isAvailable ? "#fff" : "#111" }}>
                {isAvailable ? "Yes" : "No"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Submit */}
          <TouchableOpacity
            onPress={handleSubmit}
            className="items-center py-4 mb-8 rounded-xl"
            style={{ backgroundColor: "#FFB730" }}
          >
            <Text className="text-base font-bold text-white">Update Book</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
