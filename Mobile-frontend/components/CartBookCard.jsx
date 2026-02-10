import { View, Text, Image, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { getToken } from "@/src/utils/secureStore";
import { jwtDecode } from "jwt-decode";

export default function CartBookCard({ book, onPress, onRemove }) {
  const router = useRouter();
  const [myUserId, setMyUserId] = useState(null);

  // 🔐 Load logged-in user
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

  const handleContactOwner = () => {
    if (!book?.user_id) {
      Alert.alert("Error", "Owner information not available.");
      return;
    }

    // Prevent self-chat
    if (myUserId === book.user_id) {
      Alert.alert("Info", "This is your own book.");
      return;
    }

    router.push({
      pathname: "/chatWindow",
      params: {
        userId: book.user_id,
        userName: book.owner_username,
        userEmail: book.owner_email,
      },
    });
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      className="flex-row p-3 mb-3 bg-white shadow-sm rounded-xl"
    >
      {/* Book Image */}
      <Image
        source={{ uri: book.image_url }}
        className="w-20 rounded-md h-28"
      />

      <View className="justify-between flex-1 ml-3">
        <View>
          <Text className="text-lg font-semibold text-black">{book.title}</Text>
          <Text className="text-gray-500">{book.author}</Text>
          <Text className="mt-1 font-semibold text-[#FFB730]">
            ${book.price}
          </Text>
        </View>

        {/* Buttons */}
        <View className="flex-row items-center mt-2">
          <TouchableOpacity
            onPress={onRemove}
            className="px-3 py-1 mr-4 bg-red-500 rounded-lg"
          >
            <Text className="font-semibold text-white">Remove</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleContactOwner}
            className="px-3 py-1 bg-[#FFB730] rounded-lg"
          >
            <Text className="font-semibold text-white">Contact Owner</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}
