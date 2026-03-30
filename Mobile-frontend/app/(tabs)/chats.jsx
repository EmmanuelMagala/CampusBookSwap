import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  useConversations,
  useVerifyUserByEmail,
} from "../../src/hooks/messages/useMessages";
import { formatRelativeTime } from "../../src/utils/dateTime";

const Chats = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const conversationsQuery = useConversations();
  const verifyUserMutation = useVerifyUserByEmail();
  const conversations = conversationsQuery.data ?? [];
  const loading = conversationsQuery.isLoading;
  const verifying = verifyUserMutation.isPending;

  const handleNewChat = () => {
    setModalVisible(true);
    setEmailInput("");
    setErrorMessage("");
  };

  const handleVerifyEmail = async () => {
    if (!emailInput.trim()) {
      setErrorMessage("Please enter an email address");
      return;
    }

    setErrorMessage("");

    try {
      const user = await verifyUserMutation.mutateAsync(emailInput.trim());

      setModalVisible(false);
      router.push({
        pathname: "/chatWindow",
        params: {
          userId: user.id,
          userName: user.username,
          userEmail: user.email,
        },
      });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Username doesn't exist. Try again.",
      );
    }
  };

  const renderConversation = ({ item }) => {
    const lastMessagePreview = item.last_message
      ? item.last_message.length > 40
        ? item.last_message.substring(0, 40) + "..."
        : item.last_message
      : "No messages yet";

    return (
      <TouchableOpacity
        className="flex-row items-center px-4 py-4 border-b border-gray-100"
        onPress={() =>
          router.push({
            pathname: "/chatWindow",
            params: {
              userId: item.other_user_id,
              userName: item.username,
              userEmail: item.email,
            },
          })
        }
      >
        {/* Avatar */}
        <View className="w-14 h-14 rounded-full bg-[#FFB730] justify-center items-center mr-3">
          <Text className="text-white text-xl font-semibold">
            {item.username
              ? item.username[0].toUpperCase()
              : item.email[0].toUpperCase()}
          </Text>
        </View>

        {/* Content */}
        <View className="flex-1">
          <View className="flex-row justify-between items-center mb-1">
            <Text className="text-base font-semibold text-gray-800">
              {item.username || item.email}
            </Text>
            <Text className="text-xs text-gray-500">
              {formatRelativeTime(item.last_message_time)}
            </Text>
          </View>
          <Text className="text-sm text-gray-500" numberOfLines={1}>
            {item.is_sent_by_me ? "You: " : ""}
            {lastMessagePreview}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="px-4 py-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
          <Text className="text-2xl font-bold text-gray-800">Chats</Text>
          <TouchableOpacity
            onPress={handleNewChat}
            className="w-12 h-12 rounded-full bg-[#FFB730] justify-center items-center"
          >
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Conversations List */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FFB730" />
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversation}
          keyExtractor={(item) => item.other_user_id.toString()}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Ionicons name="chatbubbles-outline" size={80} color="#ccc" />
              <Text className="text-gray-400 text-lg mt-4">No chats yet</Text>
              <Text className="text-gray-400 text-sm mt-2">
                Tap the + button to start a new chat
              </Text>
            </View>
          }
        />
      )}

      {/* New Chat Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50">
          <View className="bg-white rounded-2xl w-[85%] p-6">
            {/* Modal Header */}
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-800">
                Start New Chat
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Email Input */}
            <View className="mb-4">
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-4 py-3 text-base"
                placeholder="Enter email address"
                value={emailInput}
                onChangeText={(text) => {
                  setEmailInput(text);
                  setErrorMessage(""); // Clear error when typing
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Error Message */}
            {errorMessage ? (
              <Text className="text-red-600 text-sm mb-4">{errorMessage}</Text>
            ) : null}

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 py-3 rounded-lg border border-gray-300"
                onPress={() => setModalVisible(false)}
                disabled={verifying}
              >
                <Text className="text-center text-gray-700 font-semibold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="flex-1 py-3 rounded-lg bg-[#FFB730]"
                onPress={handleVerifyEmail}
                disabled={verifying}
              >
                {verifying ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text className="text-center text-white font-semibold">
                    Start Chat
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Chats;
