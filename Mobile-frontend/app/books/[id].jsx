// app/books/[id].jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
  useBookDetails,
  useComments,
  useAddComment,
  useAddToCart,
  useLikeBook,
  useUnlikeBook,
} from "@/src/hooks/books/useBooks";

import { getToken } from "@/src/utils/secureStore";
import { jwtDecode } from "jwt-decode";

export default function BookDetailsScreen() {
  const { id } = useLocalSearchParams();
  const bookId = Number(id);
  const router = useRouter();

  // 1. Fetch Data
  const { data, isLoading, isError } = useBookDetails(bookId);

  // 2. Mutations
  const likeBookMutation = useLikeBook(bookId);
  const unlikeBookMutation = useUnlikeBook(bookId);
  const commentsQ = useComments(bookId);
  const addCommentMutation = useAddComment(bookId);
  const addToCartMutation = useAddToCart(bookId);

  // 3. Derived State
  const details = data?.book ?? null;
  const likesCount = data?.likes_count ?? 0;
  const userLiked = data?.user_liked ?? false;

  // 4. Local UI State
  const [activeTab, setActiveTab] = useState("About");
  const [commentText, setCommentText] = useState("");
  const [myUserId, setMyUserId] = useState(null); // ✅ NEW

  // ✅ Get logged-in user ID (for self-chat prevention)
  useEffect(() => {
    const loadUser = async () => {
      const token = await getToken();
      if (token) {
        const decoded = jwtDecode(token);
        setMyUserId(decoded.id || decoded.userId);
      }
    };
    loadUser();
  }, []);

  // --- HANDLERS ---

  const handleToggleLike = () => {
    if (likeBookMutation.isPending || unlikeBookMutation.isPending) return;
    userLiked ? unlikeBookMutation.mutate() : likeBookMutation.mutate();
  };

  const handleAddComment = () => {
    if (!commentText.trim()) return Alert.alert("Enter a comment");
    addCommentMutation.mutate(commentText, {
      onSuccess: () => setCommentText(""),
    });
  };

  const handleAddToCart = () => {
    addToCartMutation.mutate(undefined, {
      onSuccess: () => Alert.alert("Success", "Added to cart!"),
    });
  };

  // ✅ UPDATED: Contact Owner now opens chat
  const handleContactOwner = () => {
    if (!details) return;

    // Prevent messaging yourself
    if (myUserId === details.user_id) {
      return Alert.alert("Info", "This is your own book.");
    }

    router.push({
      pathname: "/chatWindow",
      params: {
        userId: details.user_id,
        userName: details.owner_username,
        userEmail: details.owner_email,
      },
    });
  };

  // --- LOADING / ERROR ---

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
        <Text className="text-gray-500">Book details not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-3">
          <Text className="text-orange-500">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const renderTabHeader = (title, tabName) => (
    <TouchableOpacity
      onPress={() => setActiveTab(tabName)}
      className={`flex-1 items-center pb-3 ${
        activeTab === tabName
          ? "border-b-2 border-[#FFB730]"
          : "border-b border-transparent"
      }`}
    >
      <Text
        className={`text-base font-semibold ${
          activeTab === tabName ? "text-[#FFB730]" : "text-gray-500"
        }`}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF8EF" }}>
      {/* HEADER */}
      <View className="flex-row items-center px-4 py-2">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>

        <Text className="flex-1 ml-2 text-lg font-bold text-center text-gray-800">
          Book Details
        </Text>

        <View className="flex-row items-center">
          <Text className="mr-2 text-base font-medium text-gray-600">
            {likesCount}
          </Text>
          <TouchableOpacity onPress={handleToggleLike} className="p-2">
            <Ionicons
              name={userLiked ? "heart" : "heart-outline"}
              size={28}
              color={userLiked ? "#FF4D4F" : "#333"}
            />
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {/* IMAGE & INFO */}
          <View className="items-center px-6 mt-4">
            <Image
              source={{ uri: details.image_url }}
              className="w-72 h-[420px] rounded-2xl"
            />

            <Text className="px-4 mt-6 text-2xl font-bold text-center">
              {details.title}
            </Text>

            <Text className="mt-1 text-lg text-gray-500">
              by {details.author}
            </Text>

            <Text className="mt-6 mb-6 text-xl font-bold text-green-600">
              ${details.price}
            </Text>

            {/* ACTION BUTTONS (UNCHANGED UI) */}
            <View className="flex-row w-full mb-6 space-x-3">
              <TouchableOpacity
                onPress={handleContactOwner}
                className="items-center flex-1 py-4 mr-5 bg-white border border-gray-300 rounded-xl"
              >
                <Text className="text-base font-bold text-gray-700">
                  Contact Owner
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleAddToCart}
                className="items-center flex-1 py-4 rounded-xl bg-[#FFB730]"
              >
                <Text className="text-base font-bold text-white">
                  Add to Cart
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* TABS */}
          <View className="flex-row px-4 mt-2 border-b border-gray-200">
            {renderTabHeader("About", "About")}
            {renderTabHeader("Reviews", "Reviews")}
            {renderTabHeader("Similar", "Similar")}
          </View>

          <View className="px-6 mt-6">
            {activeTab === "About" && (
              <Text className="text-base leading-6 text-gray-700">
                {details.description || "No description provided."}
              </Text>
            )}

            {activeTab === "Reviews" && (
              <View>
                <View className="flex-row items-center mb-6">
                  <TextInput
                    value={commentText}
                    onChangeText={setCommentText}
                    placeholder="Write a review..."
                    className="flex-1 px-4 py-3 bg-white border rounded-xl"
                  />
                  {commentText.length > 0 && (
                    <TouchableOpacity
                      onPress={handleAddComment}
                      className="p-2 ml-3"
                    >
                      <Ionicons name="send" size={24} color="#FFB730" />
                    </TouchableOpacity>
                  )}
                </View>

                {commentsQ.data?.map((item) => (
                  <View key={item.id} className="p-4 mb-4 bg-white rounded-xl">
                    <Text className="font-bold">{item.username || "User"}</Text>
                    <Text className="mt-1 text-gray-600">{item.content}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
