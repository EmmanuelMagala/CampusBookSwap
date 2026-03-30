import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../src/api/authApi";
import {
  usePrivateMessages,
  useSendPrivateMessage,
} from "../src/hooks/messages/useMessages";
import {
  useGroupMessages,
  useSendGroupMessage,
} from "../src/hooks/groups/useGroups";
import { formatMessageTime } from "../src/utils/dateTime";

const isSuspendedError = (error) =>
  error?.response?.status === 403 &&
  error?.response?.data?.code === "ACCOUNT_SUSPENDED";

export default function ChatWindow() {
  const { userId, userName, userEmail, groupId, groupName, isGroup } =
    useLocalSearchParams();
  const isGroupChat = isGroup === "true" || isGroup === true;
  const parsedUserId = userId ? Number(userId) : null;
  const parsedGroupId = groupId ? Number(groupId) : null;

  const [inputText, setInputText] = useState("");
  const flatListRef = useRef(null);

  const { data: currentUser } = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    retry: false,
  });
  const privateMessagesQuery = usePrivateMessages(
    isGroupChat ? null : parsedUserId,
  );
  const groupMessagesQuery = useGroupMessages(
    isGroupChat ? parsedGroupId : null,
  );
  const sendPrivateMessageMutation = useSendPrivateMessage(parsedUserId);
  const sendGroupMessageMutation = useSendGroupMessage(parsedGroupId);
  const activeMessagesQuery = isGroupChat
    ? groupMessagesQuery
    : privateMessagesQuery;
  const activeSendMutation = isGroupChat
    ? sendGroupMessageMutation
    : sendPrivateMessageMutation;
  const messages = activeMessagesQuery.data ?? [];
  const loading = activeMessagesQuery.isLoading;
  const sending = activeSendMutation.isPending;
  const myId = currentUser?.id ?? null;

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages.length]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    try {
      if (isGroupChat) {
        await sendGroupMessageMutation.mutateAsync(inputText.trim());
      } else {
        await sendPrivateMessageMutation.mutateAsync(inputText.trim());
      }

      setInputText("");
    } catch (error) {
      if (isSuspendedError(error)) {
        return;
      }

      console.error("Error sending message:", error);
      Alert.alert("Error", "Failed to send message");
    }
  };

  const renderMessage = ({ item }) => {
    let isMyMessage = false;

    if (myId) {
      isMyMessage = item.sender_id === myId;
    } else {
      isMyMessage = item.sender_id.toString() !== userId?.toString();
    }

    return (
      <View className={`mb-3 ${isMyMessage ? "items-end" : "items-start"}`}>
        {isGroupChat && !isMyMessage && (
          <Text className="text-xs text-gray-500 mb-1 ml-1">
            {item.username || item.sender_name || "Member"}
          </Text>
        )}

        <View
          className={`max-w-[75%] px-4 py-3 rounded-2xl ${
            isMyMessage
              ? "bg-[#FFB730] rounded-tr-none"
              : "bg-gray-200 rounded-tl-none"
          }`}
        >
          <Text className={isMyMessage ? "text-white" : "text-gray-800"}>
            {item.content}
          </Text>
        </View>
        <Text className="text-[10px] text-gray-400 mt-1 px-1">
          {formatMessageTime(item.created_at)}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <View
          className={`w-10 h-10 rounded-full justify-center items-center mr-3 ${isGroupChat ? "bg-orange-100" : "bg-[#FFB730]"}`}
        >
          <Ionicons
            name={isGroupChat ? "people" : "person"}
            size={20}
            color={isGroupChat ? "#FFB730" : "#FFF"}
          />
        </View>

        <View className="flex-1">
          <Text className="text-lg font-semibold" numberOfLines={1}>
            {isGroupChat ? groupName : userName || userEmail}
          </Text>
          {!isGroupChat && (
            <Text className="text-sm text-gray-500">{userEmail}</Text>
          )}
        </View>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#FFB730" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={
              <View className="flex-1 justify-center items-center py-20">
                <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
                <Text className="text-gray-400 mt-4 text-center px-8">
                  {isGroupChat
                    ? `Welcome to ${groupName}! Say hello.`
                    : "No messages yet. Start the conversation!"}
                </Text>
              </View>
            }
          />
        )}

        <View className="flex-row items-center px-4 py-3 bg-white border-t border-gray-200">
          <TextInput
            className="flex-1 bg-gray-100 rounded-full px-4 py-3 mr-2 text-base"
            placeholder={
              isGroupChat ? `Message ${groupName}...` : "Write a message..."
            }
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={sendMessage}
            disabled={!inputText.trim() || sending}
            className={`w-12 h-12 rounded-full justify-center items-center ${
              inputText.trim() && !sending ? "bg-[#FFB730]" : "bg-gray-300"
            }`}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
