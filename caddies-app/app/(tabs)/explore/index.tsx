import CaddyCard from "@/components/caddies";
import { CaddyFilters, FilterOptions } from "@/components/CaddyFilters";
import { TabType } from "@/components/CaddyTabs";
import { useSession } from "@/components/ctx";
import { ThemedText } from "@/components/ThemedText";
import { debounce } from "@/helpers/debounce";
import { removeNullValues } from "@/helpers/removeNullValues";
import { CaddieInterface } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
const caddiesUrl = "http://localhost:4000/caddies";

// Separate search component to prevent re-renders
const SearchBar = React.memo(({ 
  searchTerm, 
  onSearchChange, 
  filters, 
  onFiltersChange 
}: {
  searchTerm: string;
  onSearchChange: (text: string) => void;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
}) => (
  <View style={styles.searchContainer}>
    <View style={styles.searchInputContainer}>
      <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
      <TextInput
        placeholder="Search caddies..."
        value={searchTerm}
        onChangeText={onSearchChange}
        style={styles.searchInput}
        placeholderTextColor="#999"
      />
      {searchTerm.length > 0 && (
        <TouchableOpacity
          onPress={() => onSearchChange("")}
          style={styles.clearButton}
        >
          <Ionicons name="close-circle" size={20} color="#666" />
        </TouchableOpacity>
      )}
    </View>
    <CaddyFilters
      currentFilters={filters}
      onFiltersChange={onFiltersChange}
    />
  </View>
));

export default function TabTwoScreen() {
  const { session } = useSession();
  const [activeTab, setActiveTab] = useState<TabType>("available");
  const [filters, setFilters] = useState<FilterOptions>({
    rating: 0,
    gender: "",
    priceRange: [0, 2000],
  });
  const [caddies, setCaddies] = useState<CaddieInterface[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchCaddies = async () => {
      try {
        const response = await axios.get(caddiesUrl, {
          headers: {
            Authorization: `Bearer ${session?.token}`,
          },
        });
        setCaddies(response.data.data);
      } catch (error) {
        console.error("Error fetching caddies:", error);
      }
    };
    fetchCaddies();
  }, []);

  const debouncedSearch = useCallback(
    debounce(async (term: string, filters: FilterOptions) => {
      try {
        const selectedFilters = removeNullValues(filters);
        const response = await axios.get(caddiesUrl, {
          params: {
            searchTerm: term,
            ...selectedFilters,
          },
          headers: {
            Authorization: `Bearer ${session?.token}`,
          },
        });
        setCaddies(response.data.data);
      } catch (error) {
        console.error("Error fetching caddies:", error);
      }
    }, 500),
    []
  );

  useEffect(() => {
    debouncedSearch(searchTerm, filters);
  }, [searchTerm, filters, debouncedSearch]);

  useEffect(() => {
    return () => {
      debouncedSearch.cancel?.();
    };
  }, [debouncedSearch]);

  const handleNavigateToBookCardie = (caddyId: string) => {
    router.push({
      pathname: "/(tabs)/explore/bookCardie",
      params: { caddyId },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <ThemedText type="title" style={styles.title}>
          Explore Caddies
        </ThemedText>
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filters={filters}
          onFiltersChange={setFilters}
        />
      </View>
      <FlatList
        data={caddies}
        renderItem={({ item }) => {
          return (
            <Pressable onPress={() => handleNavigateToBookCardie(item._id)}>
              <CaddyCard item={item} />
            </Pressable>
          );
        }}
        //empty list component
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>No caddies found.</ThemedText>
          </View>
        )}
        keyExtractor={(item) => item._id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    marginBottom: 20,
    textAlign: "center",
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
  },
  listContent: {
    paddingBottom: 50,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 16,
    marginBottom: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingVertical: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  headerContainer: {
    padding: 16,
  },
});
