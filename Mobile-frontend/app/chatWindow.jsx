import React, { useState, useEffect, useRef } from "react";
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
import axios from "axios";
import { MESSAGES_API, GROUPS_API } from "../constants/API"; // Make sure GROUPS_API is imported
import { getToken } from "../src/utils/secureStore";
import { jwtDecode } from "jwt-decode"; // You'll need to install this: npm install jwt-decode

export default function ChatWindow() {
  // 1. Get all possible params (Private & Group)
  const { userId, userName, userEmail, groupId, groupName, isGroup } = useLocalSearchParams();
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [myId, setMyId] = useState(null); // To know which messages are mine
  const flatListRef = useRef(null);

  useEffect(() => {
    getCurrentUser();
    fetchMessages();
    
    // Poll for new messages every 3 seconds
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [userId, groupId, isGroup]); // Re-run if params change

  // Decode token to get my own ID (so we know who sent what)
  const getCurrentUser = async () => {
    try {
      const token = await getToken();
      if (token) {
        const decoded = jwtDecode(token);
        setMyId(decoded.id || decoded.userId); 
      }
    } catch (e) {
      console.log("Error decoding token", e);
    }
  };

  const fetchMessages = async () => {
    // --- CRITICAL FIX: PREVENT UNDEFINED CALLS ---
    if (!userId && !groupId) {
      console.log("Waiting for navigation params...");
      return; 
    }

    try {
      const token = await getToken();
      let url;
      
      // Handle Boolean check safely (Expo router params are strings)
      const isGroupChat = isGroup === "true" || isGroup === true;

      if (isGroupChat) {
        // GROUP MODE
        if (!groupId) return; // Stop if no group ID
        url = GROUPS_API.groupMessages(groupId);
      } else {
        // PRIVATE MODE
        if (!userId) return; // Stop if no user ID
        url = MESSAGES_API.privateMessages(userId);
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      setMessages(response.data);
      if (loading) setLoading(false);

    } catch (error) {
      console.error("Error fetching messages:", error);
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    setSending(true);
    try {
      const token = await getToken();
      const isGroupChat = isGroup === "true" || isGroup === true;
      
      if (isGroupChat) {
        // --- SEND GROUP MESSAGE ---
        await axios.post(
          GROUPS_API.sendGroupMessage(groupId),
          { content: inputText.trim() },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        // --- SEND PRIVATE MESSAGE ---
        await axios.post(
          MESSAGES_API.sendPrivateMessage,
          {
            receiver_id: userId,
            content: inputText.trim(),
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setInputText("");
      fetchMessages(); // Refresh immediately
    } catch (error) {
      console.error("Error sending message:", error);
      Alert.alert("Error", "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }) => {
    // Determine if message is sent by me
    let isMyMessage = false;
    
    if (myId) {
      isMyMessage = item.sender_id === myId;
    } else {
      // Fallback logic if myId isn't loaded yet
      isMyMessage = item.sender_id.toString() !== userId?.toString();
    }

    const isGroupChat = isGroup === "true" || isGroup === true;

    return (
      <View className={`mb-3 ${isMyMessage ? "items-end" : "items-start"}`}>
        
        {/* Show Sender Name in Group Chat (if not me) */}
        {isGroupChat && !isMyMessage && (
          <Text className="text-xs text-gray-500 mb-1 ml-1">
            {item.username || "Member"}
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
          {new Date(item.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    );
  };

  const isGroupChat = isGroup === "true" || isGroup === true;

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          className="mr-3"
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        
        {/* Dynamic Icon */}
        <View className={`w-10 h-10 rounded-full justify-center items-center mr-3 ${isGroupChat ? "bg-orange-100" : "bg-[#FFB730]"}`}>
             <Ionicons 
               name={isGroupChat ? "people" : "person"} 
               size={20} 
               color={isGroupChat ? "#FFB730" : "#FFF"} 
             />
        </View>

        <View className="flex-1">
          {/* Dynamic Title */}
          <Text className="text-lg font-semibold" numberOfLines={1}>
            {isGroupChat ? groupName : (userName || userEmail)}
          </Text>
          {!isGroupChat && <Text className="text-sm text-gray-500">{userEmail}</Text>}
        </View>
      </View>

      {/* Messages */}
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
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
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

        {/* Input Area */}
        <View className="flex-row items-center px-4 py-3 bg-white border-t border-gray-200">
          <TextInput
            className="flex-1 bg-gray-100 rounded-full px-4 py-3 mr-2 text-base"
            placeholder={isGroupChat ? `Message ${groupName}...` : "Write a message..."}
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