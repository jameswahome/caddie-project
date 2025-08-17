import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import React, { useState } from "react";
import { Modal, StyleSheet, TouchableOpacity, View } from "react-native";

export type FilterOptions = {
  rating: number;
  gender: string;
  priceRange: [number, number];
};

type CaddyFiltersProps = {
  onFiltersChange: (filters: FilterOptions) => void;
  currentFilters: FilterOptions;
};

export function CaddyFilters({
  onFiltersChange,
  currentFilters,
}: CaddyFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [tempFilters, setTempFilters] = useState<FilterOptions>(currentFilters);

  const ratingOptions = [0, 3, 4, 4.5, 5];
  const genderOptions = [
    { value: "", label: "All" },
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
  ] as const;

  const applyFilters = () => {
    onFiltersChange(tempFilters);
    setShowFilters(false);
  };

  const resetFilters = () => {
    const defaultFilters: FilterOptions = {
      rating: 0,
      gender: "",
      priceRange: [0, 2000],
    };
    setTempFilters(defaultFilters);
    onFiltersChange(defaultFilters);
    setShowFilters(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setShowFilters(true)}
      >
        <ThemedText style={styles.filterButtonText}>Filters</ThemedText>
      </TouchableOpacity>

      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ThemedView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <ThemedText style={styles.cancelButton}>Cancel</ThemedText>
            </TouchableOpacity>
            <ThemedText type="subtitle">Filters</ThemedText>
            <TouchableOpacity onPress={applyFilters}>
              <ThemedText style={styles.applyButton}>Apply</ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.filterSection}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
              Minimum Rating
            </ThemedText>
            <View style={styles.optionsContainer}>
              {ratingOptions.map((rating) => (
                <TouchableOpacity
                  key={rating}
                  style={[
                    styles.optionButton,
                    tempFilters.rating === rating && styles.selectedOption,
                  ]}
                  onPress={() =>
                    setTempFilters({ ...tempFilters, rating: rating })
                  }
                >
                  <ThemedText
                    style={[
                      styles.optionText,
                      tempFilters.rating === rating &&
                        styles.selectedOptionText,
                    ]}
                  >
                    {rating === 0 ? "Any" : `${rating}+ ⭐`}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
              Gender
            </ThemedText>
            <View style={styles.optionsContainer}>
              {genderOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.optionButton,
                    tempFilters.gender === option.value &&
                      styles.selectedOption,
                  ]}
                  onPress={() =>
                    setTempFilters({
                      ...tempFilters,
                      gender: option.value,
                    })
                  }
                >
                  <ThemedText
                    style={[
                      styles.optionText,
                      tempFilters.gender === option.value &&
                        styles.selectedOptionText,
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
              Price Range (KES)
            </ThemedText>
            <View style={styles.priceRangeContainer}>
              <ThemedText style={styles.priceLabel}>
                KES {tempFilters.priceRange[0]} - KES {tempFilters.priceRange[1]}
              </ThemedText>
              <View style={styles.priceButtonsContainer}>
                <TouchableOpacity
                  style={[
                    styles.priceButton,
                    tempFilters.priceRange[0] === 0 && tempFilters.priceRange[1] === 500 && styles.selectedOption,
                  ]}
                  onPress={() => setTempFilters({ ...tempFilters, priceRange: [0, 500] })}
                >
                  <ThemedText style={[
                    styles.optionText,
                    tempFilters.priceRange[0] === 0 && tempFilters.priceRange[1] === 500 && styles.selectedOptionText,
                  ]}>0-500</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.priceButton,
                    tempFilters.priceRange[0] === 500 && tempFilters.priceRange[1] === 1000 && styles.selectedOption,
                  ]}
                  onPress={() => setTempFilters({ ...tempFilters, priceRange: [500, 1000] })}
                >
                  <ThemedText style={[
                    styles.optionText,
                    tempFilters.priceRange[0] === 500 && tempFilters.priceRange[1] === 1000 && styles.selectedOptionText,
                  ]}>500-1000</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.priceButton,
                    tempFilters.priceRange[0] === 1000 && tempFilters.priceRange[1] === 2000 && styles.selectedOption,
                  ]}
                  onPress={() => setTempFilters({ ...tempFilters, priceRange: [1000, 2000] })}
                >
                  <ThemedText style={[
                    styles.optionText,
                    tempFilters.priceRange[0] === 1000 && tempFilters.priceRange[1] === 2000 && styles.selectedOptionText,
                  ]}>1000-2000</ThemedText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.priceButton,
                    tempFilters.priceRange[0] === 2000 && tempFilters.priceRange[1] === 5000 && styles.selectedOption,
                  ]}
                  onPress={() => setTempFilters({ ...tempFilters, priceRange: [2000, 5000] })}
                >
                  <ThemedText style={[
                    styles.optionText,
                    tempFilters.priceRange[0] === 2000 && tempFilters.priceRange[1] === 5000 && styles.selectedOptionText,
                  ]}>2000+</ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity style={styles.resetButton} onPress={resetFilters}>
            <ThemedText style={styles.resetButtonText}>
              Reset All Filters
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  filterButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-end",
    marginBottom: 12,
  },
  filterButtonText: {
    color: "white",
    fontWeight: "600",
  },
  modalContainer: {
    flex: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    marginBottom: 20,
  },
  cancelButton: {
    color: "#007AFF",
    fontSize: 16,
  },
  applyButton: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  filterSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  selectedOption: {
    backgroundColor: "#007AFF",
    borderColor: "#007AFF",
  },
  optionText: {
    fontSize: 14,
  },
  selectedOptionText: {
    color: "white",
  },
  resetButton: {
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ff4444",
    alignItems: "center",
  },
  resetButtonText: {
    color: "#ff4444",
    fontWeight: "600",
  },
  priceRangeContainer: {
    gap: 12,
  },
  priceLabel: {
    fontSize: 16,
    fontWeight: "500",
    textAlign: "center",
    marginBottom: 8,
  },
  priceButtonsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  priceButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    minWidth: 80,
    alignItems: "center",
  },
});
