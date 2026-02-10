import { View, FlatList, ActivityIndicator, Text } from "react-native";
import React, { useState } from "react";
import { useRouter } from "expo-router";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import AddBookTopBar from "@/components/AddBookTopBar";
import UserBookCard from "@/components/UserBookCard";

import {
  useGetUserBooks,
  useMarkBookAsExchanged,
  useMarkBookAsAvailable,
  useSearchMyBooks,
} from "@/src/hooks/books/useBooks";

export default function MyBooks() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: allBooks, isLoading, isError } = useGetUserBooks();

  const { data: searchedBooks, isLoading: isSearching } =
    useSearchMyBooks(searchQuery);

  const markUnavailable = useMarkBookAsExchanged();
  const markAvailable = useMarkBookAsAvailable();

  const books =
    searchQuery.trim().length > 0 ? (searchedBooks ?? []) : (allBooks ?? []);

  const handleToggleAvailability = (bookId, currentValue) => {
    if (currentValue) {
      markUnavailable.mutate(bookId);
    } else {
      markAvailable.mutate(bookId);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-white">
        <AddBookTopBar
          onAddPress={() => router.push("/books/addBook")}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
        <View className="mt-3 ml-3">
          <Text className="text-2xl font-bold">My Books</Text>
        </View>
        {isLoading || isSearching ? (
          <ActivityIndicator size="large" style={{ marginTop: 24 }} />
        ) : isError ? (
          <View className="items-center mt-8">
            <Text>Failed to load your books</Text>
          </View>
        ) : books.length === 0 ? (
          <View className="items-center mt-8">
            <Text>
              {searchQuery
                ? "No matching books found"
                : "No books yet — add one!"}
            </Text>
          </View>
        ) : (
          <FlatList
            data={books}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ paddingTop: 16, paddingBottom: 80 }}
            renderItem={({ item }) => (
              <UserBookCard
                id={item.id}
                title={item.title}
                author={item.author}
                category={item.category}
                condition={item.condition}
                price={item.price}
                image={item.image_url}
                isAvailable={item.is_available}
                onToggleAvailable={() =>
                  handleToggleAvailability(item.id, item.is_available)
                }
                onPress={() => router.push(`/books/my/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
