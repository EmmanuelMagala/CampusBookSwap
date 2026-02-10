import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const FilterModal = ({ visible, onClose, onApplyFilters }) => {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [selectedCondition, setSelectedCondition] = useState("");
  const [selectedSort, setSelectedSort] = useState("");

  const categories = [
    "Mathematics",
    "Physics", 
    "Biology",
    "Literature",
    "Computer Science",
    "Chemistry",
    "History",
    "Psychology"
  ];

  const conditions = ["New", "Used"];
  const sortOptions = ["Popular", "Newest", "Near Me"];

  const handleReset = () => {
    setSelectedCategory("");
    setPriceRange([0, 100]);
    setSelectedCondition("");
    setSelectedSort("");
  };

  const handleApply = () => {
    const filters = {
      category: selectedCategory,
      priceRange,
      condition: selectedCondition,
      sortBy: selectedSort,
    };
    onApplyFilters(filters);
    onClose();
  };

  const RadioButton = ({ selected, onPress, label }) => (
    <TouchableOpacity style={styles.radioContainer} onPress={onPress}>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
      </View>
      <Text style={styles.radioLabel}>{label}</Text>
    </TouchableOpacity>
  );

  const SelectButton = ({ selected, onPress, label }) => (
    <TouchableOpacity
      style={[styles.selectButton, selected && styles.selectButtonSelected]}
      onPress={onPress}
    >
      <Text style={[styles.selectButtonText, selected && styles.selectButtonTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Filter</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Category Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category</Text>
            {categories.map((category) => (
              <RadioButton
                key={category}
                selected={selectedCategory === category}
                onPress={() => setSelectedCategory(category)}
                label={category}
              />
            ))}
          </View>

          <View style={styles.divider} />

          {/* Price Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price Range</Text>
            <View style={styles.priceRangeContainer}>
              {["$0-$20", "$20-$40", "$40-$60", "$60-$100", "$100+"].map((range, index) => {
                const isSelected = 
                  (index === 0 && priceRange[1] <= 20) ||
                  (index === 1 && priceRange[1] > 20 && priceRange[1] <= 40) ||
                  (index === 2 && priceRange[1] > 40 && priceRange[1] <= 60) ||
                  (index === 3 && priceRange[1] > 60 && priceRange[1] <= 100) ||
                  (index === 4 && priceRange[1] > 100);
                
                return (
                  <TouchableOpacity
                    key={range}
                    style={[styles.priceRangeButton, isSelected && styles.priceRangeButtonSelected]}
                    onPress={() => {
                      const ranges = [[0, 20], [20, 40], [40, 60], [60, 100], [100, 200]];
                      setPriceRange(ranges[index]);
                    }}
                  >
                    <Text style={[styles.priceRangeText, isSelected && styles.priceRangeTextSelected]}>
                      {range}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.divider} />

          {/* Condition Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Condition</Text>
            <View style={styles.conditionContainer}>
              {conditions.map((condition) => (
                <RadioButton
                  key={condition}
                  selected={selectedCondition === condition}
                  onPress={() => setSelectedCondition(condition)}
                  label={condition}
                />
              ))}
            </View>
          </View>

          <View style={styles.divider} />

          {/* Sort By Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sort By</Text>
            <View style={styles.sortContainer}>
              {sortOptions.map((option) => (
                <SelectButton
                  key={option}
                  selected={selectedSort === option}
                  onPress={() => setSelectedSort(option)}
                  label={option}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Bottom Buttons */}
        <View style={styles.bottomButtons}>
          <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Text style={styles.applyButtonText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
  },
  radioContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#E5E5E5",
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: "#FFB730",
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFB730",
  },
  radioLabel: {
    fontSize: 16,
    color: "#333",
  },
  priceRangeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  priceRangeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    backgroundColor: "#FFFFFF",
  },
  priceRangeButtonSelected: {
    backgroundColor: "#FFB730",
    borderColor: "#FFB730",
  },
  priceRangeText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  priceRangeTextSelected: {
    color: "#FFFFFF",
  },
  conditionContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  sortContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  selectButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
  },
  selectButtonSelected: {
    backgroundColor: "#FFB730",
    borderColor: "#FFB730",
  },
  selectButtonText: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
  },
  selectButtonTextSelected: {
    color: "#FFFFFF",
  },
  bottomButtons: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 40,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  resetButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    alignItems: "center",
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
  applyButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    backgroundColor: "#FFB730",
    alignItems: "center",
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});

export default FilterModal;