// components/BookCard.jsx
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function BookCard({
  title,
  author,
  category,
  condition,
  price,
  image,
}) {
  return (
    <TouchableOpacity className="flex-row p-4 mx-4 mb-4 bg-white border border-gray-200 shadow-sm rounded-2xl">
      <Image
        source={image}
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
        </View>
      </View>
    </TouchableOpacity>
  );
}
