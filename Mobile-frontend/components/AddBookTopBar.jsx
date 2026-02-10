import { View, Text, TouchableOpacity, TextInput } from "react-native";
import React from "react";
import { Feather, Ionicons, FontAwesome5 } from "@expo/vector-icons";

const AddBookTopBar = ({ onAddPress, onSearchChange, searchQuery }) => {
  const primaryColor = "#FFB730";
  const iconSize = 24;

  return (
    <View className="flex-col pt-2 pb-4 bg-white border-b border-gray-100 shadow-sm">
      {/* --- Row 1: Book Icon (Left) | Title (Center) | Add Button (Right) --- */}
      <View className="flex-row items-center justify-between px-4 mb-3">
        {/* Left: Book Icon (Replacing the '+' button placeholder on the left) */}
        <View className="flex-row items-center">
          <FontAwesome5 name="book-open" size={iconSize} color={primaryColor} />
        </View>

        {/* Center: Title Text */}
        {/* NOTE: To truly center the title, we often need to use absolute positioning or ensure the left/right content has equal width.
           Here, we'll place the title centrally, but we must use a placeholder (empty view) on the left 
           to balance the space taken by the right-side button. */}
        <View className="absolute flex-row items-center justify-center w-full">
          <Text className="text-xl font-bold text-gray-800">Add a Book</Text>
        </View>

        {/* Right: Plus Button in Round Circle (The Action Button) */}
        <TouchableOpacity
          onPress={onAddPress}
          className="z-10 items-center justify-center w-10 h-10 bg-orange-100 rounded-full shadow-sm" // z-10 ensures it's above the centrally positioned title
        >
          <Ionicons name="add" size={iconSize} color={primaryColor} />
        </TouchableOpacity>
      </View>

      {/* --- Row 2: Search Bar (Full Width) --- */}
      <View className="px-4">
        <View className="flex-row items-center w-full h-12 bg-gray-100 border border-gray-200 rounded-xl">
          <Feather name="search" size={iconSize - 6} color="#888" />
          <TextInput
            placeholder="Search my books..."
            placeholderTextColor="#888"
            className="flex-1 px-3 text-base text-black"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
        </View>
      </View>
    </View>
  );
};

export default AddBookTopBar;
