// components/books/PublicBookCard.jsx
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function PublicBookCard({
  title,
  author,
  category,
  condition,
  price,
  image,
  isAvailable,
  onPress,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row p-4 mx-4 mb-4 bg-white border border-gray-200 shadow-sm rounded-2xl"
    >
      <Image
        source={{ uri: image }}
        className="w-24 rounded-lg h-36"
        resizeMode="cover"
      />

      <View className="justify-between flex-1 ml-4">
        <View>
          <Text className="text-lg font-bold text-gray-900" numberOfLines={2}>
            {title}
          </Text>
          <Text className="mt-1 text-sm text-gray-500">by {author}</Text>
        </View>

        <View className="mt-2">
          <Text className="text-xs font-bold text-gray-400 uppercase">
            {category}
          </Text>
          <Text className="text-xs text-gray-600">Condition: {condition}</Text>

          <Text className="mt-1 text-base font-semibold text-orange-500">
            ${price}
          </Text>

          <Text
            className={`mt-1 text-xs font-semibold ${
              isAvailable ? "text-green-600" : "text-red-500"
            }`}
          >
            {isAvailable ? "Available" : "Unavailable"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
