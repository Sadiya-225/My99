import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image,
} from "react-native";
import React, { useState } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { categories } from "@/constants/data";
import icons from "@/constants/icons";

export type SortOption = "newest" | "oldest" | "relevance";
export type DateFilter = "today" | "week" | "month" | "all";

interface FilterSidebarProps {
  visible: boolean;
  onClose: () => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  dateFilter: DateFilter;
  onDateFilterChange: (filter: DateFilter) => void;
}

const FilterSidebar = ({
  visible,
  onClose,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  dateFilter,
  onDateFilterChange,
}: FilterSidebarProps) => {
  const translateX = useSharedValue(300);

  React.useEffect(() => {
    if (visible) {
      translateX.value = withSpring(0, {
        damping: 20,
        stiffness: 90,
      });
    } else {
      translateX.value = withTiming(300, { duration: 200 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "relevance", label: "Most Relevant" },
  ];

  const dateOptions: { value: DateFilter; label: string }[] = [
    { value: "today", label: "Today" },
    { value: "week", label: "This Week" },
    { value: "month", label: "This Month" },
    { value: "all", label: "All Time" },
  ];

  const handleClearFilters = () => {
    onCategoryChange("General");
    onSortChange("newest");
    onDateFilterChange("all");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50">
        <TouchableOpacity
          className="flex-1"
          activeOpacity={1}
          onPress={onClose}
        />
        <Animated.View
          style={animatedStyle}
          className="absolute right-0 top-0 bottom-0 w-4/5 bg-white shadow-2xl"
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="p-5">
              <View className="flex flex-row items-center justify-between mb-6 mt-10">
                <Text className="text-2xl font-rubik-bold text-black-300">
                  Filters
                </Text>
                <TouchableOpacity
                  onPress={onClose}
                  className="bg-primary-200 rounded-full size-10 items-center justify-center"
                >
                  <Image source={icons.backArrow} className="size-5" />
                </TouchableOpacity>
              </View>

              <View className="mb-6">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-lg font-rubik-medium text-black-300">
                    Categories
                  </Text>
                  {selectedCategory !== "General" && (
                    <TouchableOpacity onPress={() => onCategoryChange("General")}>
                      <Text className="text-sm font-rubik text-primary-300">
                        Clear
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex flex-wrap flex-row gap-2">
                  {categories.map((item) => (
                    <TouchableOpacity
                      key={item.category}
                      onPress={() => onCategoryChange(item.category)}
                      className={`px-4 py-2.5 rounded-full ${
                        selectedCategory === item.category
                          ? "bg-primary-300"
                          : "bg-primary-100 border border-primary-200"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          selectedCategory === item.category
                            ? "text-white font-rubik-bold"
                            : "text-black-300 font-rubik"
                        }`}
                      >
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View className="mb-6 border-t border-primary-100 pt-6">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-lg font-rubik-medium text-black-300">
                    Sort By
                  </Text>
                  {sortBy !== "newest" && (
                    <TouchableOpacity onPress={() => onSortChange("newest")}>
                      <Text className="text-sm font-rubik text-primary-300">
                        Clear
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                {sortOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => onSortChange(option.value)}
                    className="flex flex-row items-center justify-between py-3 border-b border-primary-100"
                  >
                    <Text
                      className={`text-base ${
                        sortBy === option.value
                          ? "text-primary-300 font-rubik-bold"
                          : "text-black-300 font-rubik"
                      }`}
                    >
                      {option.label}
                    </Text>
                    {sortBy === option.value && (
                      <View className="bg-primary-300 rounded-full size-5 items-center justify-center">
                        <View className="bg-white rounded-full size-2" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <View className="mb-6 border-t border-primary-100 pt-6">
                <View className="flex flex-row items-center justify-between mb-3">
                  <Text className="text-lg font-rubik-medium text-black-300">
                    Date Range
                  </Text>
                  {dateFilter !== "all" && (
                    <TouchableOpacity onPress={() => onDateFilterChange("all")}>
                      <Text className="text-sm font-rubik text-primary-300">
                        Clear
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex flex-wrap flex-row gap-2">
                  {dateOptions.map((option) => (
                    <TouchableOpacity
                      key={option.value}
                      onPress={() => onDateFilterChange(option.value)}
                      className={`px-4 py-2.5 rounded-full ${
                        dateFilter === option.value
                          ? "bg-primary-300"
                          : "bg-primary-100 border border-primary-200"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          dateFilter === option.value
                            ? "text-white font-rubik-bold"
                            : "text-black-300 font-rubik"
                        }`}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View className="flex flex-row gap-3 mt-4">
                <TouchableOpacity
                  onPress={handleClearFilters}
                  className="flex-1 bg-primary-100 py-3 rounded-full items-center justify-center border border-primary-200"
                >
                  <Text className="text-black-300 font-rubik-bold">
                    Clear All
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onClose}
                  className="flex-1 bg-primary-300 py-3 rounded-full items-center justify-center"
                >
                  <Text className="text-white font-rubik-bold">Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default FilterSidebar;
