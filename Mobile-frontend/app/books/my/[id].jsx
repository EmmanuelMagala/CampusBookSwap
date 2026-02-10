// app/books/my/[id].jsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
  useBookDetails,
  useDeleteBook,
  useLikeBook,
  useUnlikeBook,
} from "@/src/hooks/books/useBooks";

export default function MyBookDetails() {
  const { id } = useLocalSearchParams();
  const bookId = Number(id);
  const router = useRouter();

  const { data, isLoading, isError } = useBookDetails(bookId);
  const details = data?.book ?? null;
  const likesCount = data?.likes_count ?? 0;
  const userLiked = data?.user_liked ?? false;

  const deleteMutation = useDeleteBook();
  const likeMutation = useLikeBook(bookId);
  const unlikeMutation = useUnlikeBook(bookId);

  // local like state to show immediate feedback
  const [localLiked, setLocalLiked] = useState(userLiked);
  const [localLikesCount, setLocalLikesCount] = useState(likesCount);

  useEffect(() => {
    setLocalLiked(userLiked);
    setLocalLikesCount(likesCount);
  }, [userLiked, likesCount]);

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
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-orange-500">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleDelete = () => {
    Alert.alert("Delete book", "Are you sure you want to delete this book?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteMutation.mutate(bookId, {
            onSuccess: () => {
              Alert.alert("Deleted", "Book deleted successfully");
              router.replace("/(tabs)/myBooks");
            },
            onError: () => {
              Alert.alert("Error", "Failed to delete book");
            },
          });
        },
      },
    ]);
  };

  const handleEdit = () => {
    // navigate to edit page
    router.push(`/books/my/${bookId}/edit`);
  };

  const handleToggleLike = () => {
    if (!localLiked) {
      setLocalLiked(true);
      setLocalLikesCount((p) => p + 1);
      likeMutation.mutate(undefined, {
        onError: () => {
          setLocalLiked(userLiked);
          setLocalLikesCount(likesCount);
          Alert.alert("Error", "Failed to like book");
        },
      });
    } else {
      setLocalLiked(false);
      setLocalLikesCount((p) => p - 1);
      unlikeMutation.mutate(undefined, {
        onError: () => {
          setLocalLiked(userLiked);
          setLocalLikesCount(likesCount);
          Alert.alert("Error", "Failed to unlike book");
        },
      });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF8EF" }}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-2">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text className="flex-1 ml-2 text-lg font-bold text-center text-gray-800">
          My Book
        </Text>
        <View className="flex-row items-center">
          <Text className="mr-2 text-base text-gray-600">
            {localLikesCount}
          </Text>
          <TouchableOpacity onPress={handleToggleLike} className="p-2">
            <Ionicons
              name={localLiked ? "heart" : "heart-outline"}
              size={24}
              color={localLiked ? "#FF4D4F" : "#333"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Image */}
          <View className="items-center px-6 mt-4">
            <Image
              source={{ uri: details.image_url }}
              className="w-72 h-[420px] rounded-2xl"
              style={{
                shadowColor: "#000",
                shadowOpacity: 0.15,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 5 },
                elevation: 6,
              }}
              resizeMode="cover"
            />
            <Text className="px-4 mt-6 text-2xl font-bold text-center text-gray-900">
              {details.title}
            </Text>
            <Text className="mt-1 text-lg font-medium text-center text-gray-500">
              by {details.author}
            </Text>
            <Text className="mt-1 text-xs text-center text-gray-400">
              Added: {new Date(details.created_at).toLocaleDateString()}
            </Text>
          </View>

          {/* Buttons: Edit + Delete */}
          <View className="flex-row px-6 mt-6 space-x-4">
            <TouchableOpacity
              onPress={handleEdit}
              className="mr-4 flex-1 py-3.5 rounded-xl items-center"
              style={{ backgroundColor: "#FFB730" }}
            >
              <Text className="text-base font-bold text-white ">Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDelete}
              className="ml-6 flex-1 py-3.5 rounded-xl items-center bg-white border border-gray-300"
            >
              <Text className="text-base font-bold text-red-600">Delete</Text>
            </TouchableOpacity>
          </View>

          {/* Details */}
          <View className="px-6 mt-6">
            <Text className="mb-2 text-lg font-semibold text-gray-800">
              Details
            </Text>
            <Text className="text-gray-700">
              {details.description || "No description provided."}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
