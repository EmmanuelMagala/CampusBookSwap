import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function removeBook() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  const handleImageUpload = () => {
    // You can use expo-image-picker here
    console.log("Upload Image clicked");
  };

  const handleSubmit = () => {
    console.log({ title, author, price, description, image });
    // Handle form submission
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 px-4 pt-4 bg-white">
        {/* Title */}
        <Text className="mb-2 text-base font-semibold">Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          className="p-3 mb-4 bg-orange-100 rounded-xl"
          placeholder="Enter book title"
        />

        {/* Author */}
        <Text className="mb-2 text-base font-semibold">Author</Text>
        <TextInput
          value={author}
          onChangeText={setAuthor}
          className="p-3 mb-4 bg-orange-100 rounded-xl"
          placeholder="Enter author name"
        />

        {/* Price and Upload Image Row */}
        <View className="flex-row justify-between">
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text className="mb-2 text-base font-semibold">Price</Text>
            <TextInput
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              className="p-3 bg-orange-100 rounded-xl"
              placeholder="USD"
            />
          </View>

          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text className="mb-2 text-base font-semibold">Upload Image</Text>
            <TouchableOpacity
              onPress={handleImageUpload}
              className="items-center p-3 bg-orange-100 rounded-xl"
            >
              <Text>{image ? "Change Image" : "Upload"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        <Text className="mt-4 mb-2 text-base font-semibold">Description</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          className="p-3 mb-4 bg-orange-100 rounded-xl"
          placeholder="Describe the book"
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          className="items-center py-3 mt-4 bg-orange-300 rounded-xl"
        >
          <Text className="text-lg font-semibold text-white">Submit</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
