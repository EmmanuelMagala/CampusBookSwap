import { FlatList, Text, View, ActivityIndicator } from "react-native";
import { useState, useMemo } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import TopBar from "@/components/topBar.jsx";
import PublicBookCard from "@/components/PublicBookCard.jsx";
import FilterModal from "@/components/FilterModal.jsx";

import { useGetAllBooks } from "@/src/hooks/books/useBooks";
import { useSearchBooks } from "@/src/hooks/books/useBooks";

export default function Index() {
  const router = useRouter();

  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [activeFilters, setActiveFilters] = useState({
    category: "",
    priceRange: [0, 500],
    condition: "",
    sortBy: "",
  });

  // 🔹 Fetch all books (default)
  const {
    data: allBooksData,
    isLoading: isLoadingAll,
    isError: isErrorAll,
  } = useGetAllBooks();

  // 🔹 Search books (only runs when searchQuery is not empty)
  const { data: searchResults, isFetching: isSearching } =
    useSearchBooks(searchQuery);

  const allBooks = Array.isArray(allBooksData) ? allBooksData : [];
  const searchedBooks = Array.isArray(searchResults) ? searchResults : [];

  // 🔹 Decide data source
  const booksToDisplay = searchQuery ? searchedBooks : allBooks;

  // 🔍 Filtering logic (applies to BOTH search & all books)
  const filteredBooks = useMemo(() => {
    let filtered = [...booksToDisplay];

    if (activeFilters.category) {
      filtered = filtered.filter(
        (book) =>
          book.category?.toLowerCase() === activeFilters.category.toLowerCase()
      );
    }

    filtered = filtered.filter(
      (book) =>
        Number(book.price) >= activeFilters.priceRange[0] &&
        Number(book.price) <= activeFilters.priceRange[1]
    );

    if (activeFilters.condition) {
      filtered = filtered.filter(
        (book) => book.condition === activeFilters.condition
      );
    }

    if (activeFilters.sortBy) {
      filtered.sort((a, b) => {
        switch (activeFilters.sortBy) {
          case "Popular":
            return (b.popularity || 0) - (a.popularity || 0);
          case "Newest":
            return new Date(b.created_at) - new Date(a.created_at);
          default:
            return 0;
        }
      });
    }

    return filtered;
  }, [booksToDisplay, activeFilters]);

  // 🔹 Loading states
  if (isLoadingAll) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-white">
        <ActivityIndicator size="large" color="#FFB730" />
        <Text className="mt-2 text-gray-500">Loading books...</Text>
      </SafeAreaView>
    );
  }

  if (isErrorAll) {
    return (
      <SafeAreaView className="items-center justify-center flex-1 bg-white">
        <Text className="text-red-500">Error loading books.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-white">
        <TopBar
          onFilterPress={() => setFilterModalVisible(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={() => {}}
        />

        <View className="px-4 pt-4">
          <Text className="mb-3 text-lg font-semibold text-black">
            {searchQuery ? "Search Results" : "All Books"}
          </Text>

          {isSearching && (
            <Text className="text-sm text-gray-400">
              Searching for “{searchQuery}”...
            </Text>
          )}
        </View>

        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
          renderItem={({ item }) => (
            <PublicBookCard
              title={item.title}
              author={item.author}
              category={item.category || "General"}
              condition={item.condition}
              price={item.price}
              image={item.image_url}
              isAvailable={item.is_available}
              onPress={() => router.push(`/books/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <View className="items-center mt-10">
              <Text className="text-gray-400">
                {searchQuery
                  ? "No books match your search."
                  : "No books available."}
              </Text>
            </View>
          }
        />

        <FilterModal
          visible={filterModalVisible}
          onClose={() => setFilterModalVisible(false)}
          onApplyFilters={setActiveFilters}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
