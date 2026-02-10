import {
  FlatList,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import {
  useCartItems,
  useRemoveFromCart,
  useClearCart,
} from "@/src/hooks/books/useBooks";

import CartBookCard from "@/components/CartBookCard";

export default function CartScreen() {
  const router = useRouter();

  const { data, isLoading, isError } = useCartItems();
  const removeMutation = useRemoveFromCart();
  const clearMutation = useClearCart();

  const cartBooks = Array.isArray(data) ? data : [];

  if (isLoading) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-[#FFF8EF]">
        <ActivityIndicator size="large" color="#FFB730" />
        <Text className="mt-2 text-gray-500">Loading cart...</Text>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-[#FFF8EF]">
        <Text className="text-red-500">Error loading cart.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 px-4 pt-4 bg-[#FFF8EF]">
      {/* Header Row */}
      <View className="flex-row items-center justify-between mb-4">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-lg font-semibold text-[#FFB730]">← Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => clearMutation.mutate()}
          className="px-3 py-1 bg-red-500 rounded-lg"
        >
          <Text className="font-semibold text-white">Clear Cart</Text>
        </TouchableOpacity>
      </View>

      <Text className="mb-3 text-xl font-semibold text-black">My Cart</Text>

      <FlatList
        data={cartBooks}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CartBookCard
            book={item}
            onPress={() => router.push(`/books/${item.id}`)}
            onRemove={() => removeMutation.mutate(item.id)}
          />
        )}
        ListEmptyComponent={
          <View className="items-center mt-10">
            <Text className="text-gray-400">Your cart is empty.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
