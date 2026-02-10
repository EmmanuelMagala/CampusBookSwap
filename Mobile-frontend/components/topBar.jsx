import { View, Text, TouchableOpacity, TextInput } from "react-native";
import React from "react";
import { Feather, Ionicons, FontAwesome5 } from "@expo/vector-icons";

import { useRouter } from "expo-router";

const TopBar = ({
  onFilterPress,
  onSearchChange,
  searchQuery,
  onSearchSubmit,
}) => {
  const primaryColor = "#FFB730";
  const iconSize = 24;
  const router = useRouter();
  return (
    <View className="flex-col pt-2 pb-3 bg-white border-b border-gray-100 shadow-sm">
      {/* 1. Logo & Action Icons Row */}
      <View className="flex-row items-center justify-between px-4">
        {/* Logo (Left) */}
        <TouchableOpacity>
          <FontAwesome5
            name="book-open"
            size={iconSize + 4}
            color={primaryColor}
          />
        </TouchableOpacity>

        {/* Filter & Cart Icons (Right) */}
        <View className="flex-row items-center">
          {/* Filter Icon (Simplified) */}
          <TouchableOpacity onPress={onFilterPress} className="p-2 mr-1">
            {/* Using the filter icon directly instead of the Funnel + Text button */}
            <Ionicons name="filter" size={iconSize} color={primaryColor} />
          </TouchableOpacity>

          {/* Cart Icon */}
          <TouchableOpacity
            className="p-2 ml-3"
            onPress={() => router.push("/cart/CartContainer")}
          >
            <Ionicons
              name="cart-outline"
              size={iconSize}
              color={primaryColor}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Full-Width Search Bar Row */}
      <View className="px-4 mt-3">
        <View className="flex-row items-center w-full h-12 bg-gray-100 border border-gray-200 rounded-xl">
          <Feather
            name="search"
            size={iconSize - 6}
            color="#888"
            className="ml-3"
          />
          <TextInput
            placeholder="Search for books..."
            placeholderTextColor="#888"
            className="flex-1 px-3 text-black"
            value={searchQuery}
            onChangeText={onSearchChange}
            onSubmitEditing={onSearchSubmit}
            returnKeyType="search"
          />
        </View>
      </View>
    </View>
  );
};

export default TopBar;
