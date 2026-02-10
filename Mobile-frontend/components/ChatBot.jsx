import { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import axios from "axios";

// Get screen dimensions to calculate full size dynamically
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Create an animated version of KeyboardAvoidingView
const AnimatedKeyboardAvoidingView =
  Animated.createAnimatedComponent(KeyboardAvoidingView);

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  // Animation driver: 0 = collapsed (popup), 1 = expanded (full screen)
  const expandAnim = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);

  const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

  const API_URL = `${API_BASE_URL}/api/chatbot/chat`;

  // Toggle expand/collapse animation
  const toggleExpand = () => {
    const targetValue = isExpanded ? 0 : 1;

    Animated.timing(expandAnim, {
      toValue: targetValue,
      duration: 300,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();

    setIsExpanded(!isExpanded);
  };

  // Close chat entirely
  const closeChat = () => {
    setOpen(false);
    setIsExpanded(false);
    expandAnim.setValue(0);
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMsg = { id: Date.now(), text: message, sender: "user" };
    setMessages((prev) => [...prev, userMsg]);
    setMessage("");

    try {
      const res = await axios.post(API_URL, { message });
      const botMsg = {
        id: Date.now() + 1,
        text: res.data.reply,
        sender: "bot",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          text: "Server is unavailable",
          sender: "bot",
        },
      ]);
    }
  };

  // --- Animation Interpolations ---
  const animatedWidth = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [340, SCREEN_WIDTH],
  });

  const animatedHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [500, SCREEN_HEIGHT],
  });

  const animatedBottom = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  const animatedRight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });

  const animatedRadius = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  const animatedHeaderPadding = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, Platform.OS === "ios" ? 50 : 20],
  });

  return (
    <>
      {/* Floating Button (FAB) */}
      {!open && (
        <TouchableOpacity style={styles.fab} onPress={() => setOpen(true)}>
          <Image
            source={require("../assets/images/sound-waves.png")}
            style={{ width: 35, height: 35, resizeMode: "contain" }}
          />
        </TouchableOpacity>
      )}

      {/* Chat Window */}
      {open && (
        <AnimatedKeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
          style={[
            styles.chatWindow,
            {
              width: animatedWidth,
              height: animatedHeight,
              bottom: animatedBottom,
              right: animatedRight,
              borderRadius: animatedRadius,
            },
          ]}
        >
          {/* Header */}
          <Animated.View
            style={[styles.chatHeader, { paddingTop: animatedHeaderPadding }]}
          >
            <View style={styles.dragHandleContainer}>
              <View style={styles.dragHandle} />
            </View>

            <View style={styles.headerContent}>
              <View style={styles.titleContainer}>
                <Text style={styles.title}>Campus AI</Text>
                <Text style={styles.subtitle}>Assistant</Text>
              </View>

              <View style={styles.controls}>
                <TouchableOpacity
                  onPress={toggleExpand}
                  style={styles.iconButton}
                >
                  <Text style={styles.iconText}>{isExpanded ? "−" : "⤢"}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={closeChat}
                  style={[styles.iconButton, styles.closeBtn]}
                >
                  <Text style={[styles.iconText, styles.closeText]}>×</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          {/* Messages */}
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ padding: 15, paddingBottom: 20 }}
            style={{ flex: 1 }}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
            renderItem={({ item }) => (
              <View
                style={[
                  styles.msg,
                  item.sender === "user" ? styles.userMsg : styles.botMsg,
                ]}
              >
                <Text style={styles.msgText}>{item.text}</Text>
              </View>
            )}
          />

          {/* Input */}
          <Animated.View
            style={[styles.inputRow, { paddingBottom: isExpanded ? 30 : 15 }]}
          >
            <TextInput
              placeholder="Ask something…"
              style={styles.input}
              value={message}
              onChangeText={setMessage}
            />
            <TouchableOpacity style={styles.send} onPress={sendMessage}>
              <Text style={styles.sendText}>➤</Text>
            </TouchableOpacity>
          </Animated.View>
        </AnimatedKeyboardAvoidingView>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 100,
    right: 10,
    width: 60,
    height: 60,
    backgroundColor: "#FFB730",
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    zIndex: 999,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  chatWindow: {
    position: "absolute",
    backgroundColor: "white",
    elevation: 10,
    overflow: "hidden",
    zIndex: 999,
    flexDirection: "column",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  chatHeader: {
    backgroundColor: "#FFB730",
    paddingHorizontal: 20,
    paddingBottom: 15,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 4,
  },
  dragHandleContainer: { alignItems: "center", marginBottom: 10, marginTop: 5 },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 2.5,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleContainer: { flexDirection: "column" },
  title: { fontWeight: "800", fontSize: 18, color: "#000", letterSpacing: 0.5 },
  subtitle: { fontSize: 12, color: "rgba(0,0,0,0.6)", fontWeight: "500" },
  controls: { flexDirection: "row", alignItems: "center" },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  closeBtn: { backgroundColor: "rgba(0,0,0,0.1)" },
  iconText: { fontSize: 18, fontWeight: "bold", color: "#000", lineHeight: 22 },
  closeText: { fontSize: 24, lineHeight: 26, marginTop: -2 },
  msg: { marginBottom: 12, padding: 12, borderRadius: 16, maxWidth: "80%" },
  userMsg: {
    backgroundColor: "#FFB730",
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  botMsg: {
    backgroundColor: "#F2F2F2",
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  msgText: { fontSize: 15, lineHeight: 22, color: "#333" },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    borderTopWidth: 1,
    borderColor: "#EEE",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    borderRadius: 25,
    paddingHorizontal: 20,
    height: 50,
    fontSize: 16,
    color: "#333",
  },
  send: {
    marginLeft: 12,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFB730",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#FFB730",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  sendText: { color: "#fff", fontWeight: "bold", fontSize: 20, marginLeft: 2 },
});
