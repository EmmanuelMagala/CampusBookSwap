// app/books/ImageEditor.jsx
import React, { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";

import Slider from "@react-native-community/slider"; // Import Slider from community package

import { SafeAreaView } from "react-native-safe-area-context";
import * as ImageManipulator from "expo-image-manipulator";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function ImageEditor() {
  const router = useRouter();
  const { uri } = useLocalSearchParams();

  const [image, setImage] = useState(uri);
  const [scale, setScale] = useState(1);

  const rotate = async () => {
    const edited = await ImageManipulator.manipulateAsync(
      image,
      [{ rotate: 90 }],
      { compress: 1 }
    );
    setImage(edited.uri);
  };

  const flip = async () => {
    const edited = await ImageManipulator.manipulateAsync(
      image,
      [{ flip: ImageManipulator.FlipType.Horizontal }],
      { compress: 1 }
    );
    setImage(edited.uri);
  };

  const crop3x4 = async () => {
    const edited = await ImageManipulator.manipulateAsync(
      image,
      [
        {
          crop: {
            originX: 0,
            originY: 0,
            width: 1080,
            height: 1440,
          },
        },
      ],
      { compress: 1 }
    );
    setImage(edited.uri);
  };

  const finish = () => {
    router.push({
      pathname: "/books/AddBook",
      params: { edited: image },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <View className="items-center justify-center flex-1">
        <Image
          source={{ uri: image }}
          style={{
            width: "100%",
            height: "80%",
            resizeMode: "contain",
            transform: [{ scale }],
          }}
        />
      </View>

      <View className="p-4 bg-white rounded-t-3xl">
        <Text className="mb-2 text-lg font-bold text-center">Edit Image</Text>

        {/* Zoom slider */}
        <Slider
          minimumValue={1}
          maximumValue={3}
          value={scale}
          onValueChange={(v) => setScale(v)}
        />

        <View className="flex-row justify-around mt-4">
          <TouchableOpacity onPress={rotate}>
            <Text className="p-3 bg-gray-200 rounded-xl">Rotate</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={flip}>
            <Text className="p-3 bg-gray-200 rounded-xl">Flip</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={crop3x4}>
            <Text className="p-3 bg-gray-200 rounded-xl">Crop 3:4</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          className="py-3 mt-6 bg-amber-500 rounded-xl"
          onPress={finish}
        >
          <Text className="text-lg font-bold text-center text-white">Done</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
